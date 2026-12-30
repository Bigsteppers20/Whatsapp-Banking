import { useRef, useState, type DragEvent } from "react"
import { UploadIcon } from "lucide-react"
import { cn } from "cn"

import { FieldMessage } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"

/** Whether the file name ends with one of the types, such as ".pdf". */
export function hasFileType(file: File, types: readonly string[]) {
  return types.some((type) => file.name.toLowerCase().endsWith(type))
}

/** Takes files that are dropped on it or chosen from the computer. */
export function FileDrop({
  id,
  types,
  multiple = false,
  hint,
  error,
  onFiles,
}: {
  id: string
  /** Offered first when browsing. Check them too: any file can be dropped. */
  types: readonly string[]
  multiple?: boolean
  /** Which files it takes, in words. */
  hint: string
  error?: string
  onFiles: (files: File[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isOver, setIsOver] = useState(false)
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setIsOver(false)
    const files = [...event.dataTransfer.files]
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border border-dashed border-input bg-muted/50 px-4 py-8 text-center text-sm",
          isOver && "border-primary bg-primary-tint",
          error && "border-destructive"
        )}
        onDragOver={(event) => {
          event.preventDefault()
          setIsOver(true)
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={handleDrop}
      >
        <Button
          id={id}
          variant="outline"
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onClick={() => inputRef.current?.click()}
        >
          <UploadIcon aria-hidden />
          {multiple ? "Choose files" : "Choose file"}
        </Button>
        <p className="font-medium">
          {multiple ? "Or drag and drop files here" : "Or drag and drop a file"}
        </p>
        <p id={hintId} className="text-muted-foreground">
          {hint}
        </p>
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple={multiple}
          accept={types.join(",")}
          onChange={(event) => {
            onFiles([...(event.target.files ?? [])])
            // So that choosing the same file again still counts as a change.
            event.target.value = ""
          }}
        />
      </div>
      {error && <FieldMessage id={errorId} message={error} />}
    </div>
  )
}
