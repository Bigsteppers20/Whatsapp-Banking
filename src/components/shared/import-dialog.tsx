import { useState } from "react"
import { FileTextIcon, UploadIcon } from "lucide-react"

import { FileDrop, hasFileType } from "@/components/shared/file-drop"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const types = [".csv", ".xlsx", ".xls"]

/** An "Import" button that asks for a spreadsheet of records. */
export function ImportDialog({
  records,
  onImport,
}: {
  /** Plural and lower case, such as "products". */
  records: string
  /** The dialog stays open if this rejects. Say why with a toast. */
  onImport: (file: File) => Promise<unknown>
}) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return
    if (nextOpen) {
      setFile(null)
      setError(undefined)
    }
    setOpen(nextOpen)
  }

  function chooseFile([next]: File[]) {
    if (!next) return
    const isAllowed = hasFileType(next, types)
    setFile(isAllowed ? next : null)
    setError(isAllowed ? undefined : `${next.name} is not a CSV or Excel file`)
  }

  async function submit() {
    if (pending) return
    if (!file) {
      setError("Choose a file to import")
      return
    }
    setPending(true)
    try {
      await onImport(file)
      setOpen(false)
    } catch {
      // The import has already said what went wrong.
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" />}>
        <UploadIcon aria-hidden />
        Import
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import {records}</DialogTitle>
        </DialogHeader>
        <FileDrop
          id="import-file"
          types={types}
          hint="CSV or Excel file"
          error={error}
          onFiles={chooseFile}
        />
        <p aria-live="polite" className="empty:hidden">
          {file && (
            <span className="flex items-center gap-2 font-medium">
              <FileTextIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="min-w-0 break-words">{file.name}</span>
            </span>
          )}
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <SubmitButton
            type="button"
            pending={pending}
            pendingLabel="Importing"
            onClick={submit}
          >
            Import
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
