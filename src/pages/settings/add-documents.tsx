import { useState } from "react"
import { FileTextIcon, FileUpIcon, UploadIcon, XIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { FileDrop, hasFileType } from "@/components/shared/file-drop"
import { IconButton } from "@/components/shared/icon-button"
import { SectionHeader } from "@/components/shared/section-header"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type Status } from "@/components/shared/status-tone"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { documentTypes, MAX_DOCUMENT_BYTES } from "@/knowledge/types"
import { useUploadDocuments } from "@/knowledge/use-knowledge"
import { formatFileSize } from "@/lib/format"
import { TipsCard } from "@/pages/settings/tips-card"

const KNOWLEDGE_PATH = "/settings/knowledge-base"

const tips = [
  {
    title: "Supported file types",
    text: "PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT",
  },
  { title: "Maximum file size", text: "20 MB per file" },
  {
    title: "Best practices",
    text: [
      "Make sure documents are OCR-enabled for best results",
      "Clear, well-structured documents work best",
      "Use descriptive filenames",
    ],
  },
  {
    title: "Processing time",
    text: "Large documents may take a few minutes to be fully processed and indexed.",
  },
]

type Upload = {
  id: string
  file: File
  status: Status<"Ready" | "Uploading" | "Failed">
  percent: number
  error?: string
  /** False when the file itself is the problem. */
  canUpload: boolean
}

function createUpload(file: File): Upload {
  const error = !hasFileType(file, documentTypes)
    ? "This file type is not supported"
    : file.size > MAX_DOCUMENT_BYTES
      ? "This file is larger than 20 MB"
      : undefined

  return {
    id: crypto.randomUUID(),
    file,
    status: error ? "Failed" : "Ready",
    percent: 0,
    error,
    canUpload: !error,
  }
}

function UploadRow({
  upload,
  onRemove,
}: {
  upload: Upload
  onRemove: () => void
}) {
  const { file, status, percent, error } = upload
  const isUploading = status === "Uploading"

  return (
    <li className="flex items-center gap-3 border-t py-3">
      <FileTextIcon
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-medium break-words">{file.name}</p>
        {error ? (
          <p className="text-xs text-bad">{error}</p>
        ) : (
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatFileSize(file.size)}
            {isUploading && `, ${percent}% uploaded`}
          </p>
        )}
        {isUploading && (
          <Progress value={percent} aria-label={`Uploading ${file.name}`} />
        )}
      </div>
      <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
      {!isUploading && (
        <IconButton
          icon={XIcon}
          label="Remove"
          subject={file.name}
          onClick={onRemove}
        />
      )}
    </li>
  )
}

export function AddDocumentsPage() {
  const navigate = useNavigate()
  const mutation = useUploadDocuments()
  const [uploads, setUploads] = useState<Upload[]>([])
  const [error, setError] = useState<string>()

  function addFiles(files: File[]) {
    setUploads([...uploads, ...files.map(createUpload)])
    setError(undefined)
  }

  function uploadAll() {
    if (mutation.isPending) return

    const files = uploads.filter(({ canUpload }) => canUpload)
    if (files.length === 0) {
      setError("Choose at least one file to upload")
      document.getElementById("documents")?.focus()
      return
    }

    setUploads(
      uploads.map((upload) =>
        upload.canUpload
          ? { ...upload, status: "Uploading", percent: 0, error: undefined }
          : upload
      )
    )
    mutation.mutate(
      {
        files,
        onProgress: (id, percent) =>
          setUploads((current) =>
            current.map((upload) =>
              upload.id === id ? { ...upload, percent } : upload
            )
          ),
      },
      {
        // Not called if the person has left this page meanwhile.
        onSuccess: (failedIds) => {
          if (failedIds.length === 0) {
            void navigate(KNOWLEDGE_PATH, { replace: true })
            return
          }
          setUploads((current) =>
            current
              .filter(
                ({ id, canUpload }) => !canUpload || failedIds.includes(id)
              )
              .map((upload) =>
                upload.canUpload
                  ? {
                      ...upload,
                      status: "Failed",
                      error: "This file could not be uploaded",
                    }
                  : upload
              )
          )
        },
      }
    )
  }

  return (
    <PortalPage
      title="Add document"
      parents={[
        { label: "Settings", to: "/settings" },
        { label: "Knowledge base", to: KNOWLEDGE_PATH },
      ]}
    >
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <Card>
          <SectionHeader icon={FileUpIcon} title="Document upload" />
          <CardContent className="flex flex-col gap-4">
            <FileDrop
              id="documents"
              types={documentTypes}
              multiple
              hint="Supports PDF, Word, Excel, PowerPoint, and text files"
              error={error}
              onFiles={addFiles}
            />
            {uploads.length > 0 && (
              <ul aria-label="Chosen files">
                {uploads.map((upload) => (
                  <UploadRow
                    key={upload.id}
                    upload={upload}
                    onRemove={() =>
                      setUploads(uploads.filter(({ id }) => id !== upload.id))
                    }
                  />
                ))}
              </ul>
            )}
            <div className="flex justify-end gap-2">
              <Link
                to={KNOWLEDGE_PATH}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancel
              </Link>
              <SubmitButton
                type="button"
                pending={mutation.isPending}
                pendingLabel="Uploading"
                onClick={uploadAll}
              >
                <UploadIcon aria-hidden />
                Upload files
              </SubmitButton>
            </div>
          </CardContent>
        </Card>
        <TipsCard title="Tips" tips={tips} />
      </div>
    </PortalPage>
  )
}
