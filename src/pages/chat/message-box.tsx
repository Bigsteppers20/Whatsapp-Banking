import { useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { FileTextIcon, PaperclipIcon, SendIcon, XIcon } from "lucide-react"

import {
  chatFileTypes,
  MAX_CHAT_FILE_BYTES,
  MAX_MESSAGE_LENGTH,
  type NewMessage,
} from "@/chat/types"
import { hasFileType } from "@/components/shared/file-drop"
import { IconButton } from "@/components/shared/icon-button"
import { FieldMessage } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { formatFileSize } from "@/lib/format"

function getFileError(file: File) {
  if (!hasFileType(file, chatFileTypes)) {
    return "Choose a JPG, PNG, PDF, DOC or DOCX file"
  }
  if (file.size > MAX_CHAT_FILE_BYTES) return "Choose a file of up to 5 MB"
  return undefined
}

/**
 * Where a message is typed. Enter sends and Shift+Enter starts a new line. On a
 * touch screen Enter starts a new line too.
 */
export function MessageBox({
  label,
  draft = "",
  onDraftChange,
  onSend,
  isWaiting = false,
  allowFiles = false,
  autoFocus,
}: {
  label: string
  /** What was typed here before. */
  draft?: string
  onDraftChange?: (text: string) => void
  /** What was typed stays if this rejects. Say why with a toast. */
  onSend: (message: NewMessage) => Promise<unknown> | void
  /** Something else must finish first. Typing is still possible. */
  isWaiting?: boolean
  allowFiles?: boolean
  autoFocus?: boolean
}) {
  const textRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(draft)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string>()
  const [isSending, setIsSending] = useState(false)
  const isEmpty = !text.trim() && !file

  function changeText(next: string) {
    setText(next)
    onDraftChange?.(next)
  }

  async function send() {
    if (isEmpty || isSending || isWaiting) return
    textRef.current?.focus()
    setIsSending(true)
    try {
      await onSend({ text: text.trim(), file })
      changeText("")
      setFile(null)
      setFileError(undefined)
    } catch {
      // The action has already said what went wrong.
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void send()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey) return
    // Enter also picks a suggestion in languages that are typed in parts.
    if (event.nativeEvent.isComposing) return
    if (window.matchMedia("(pointer: coarse)").matches) return
    event.preventDefault()
    void send()
  }

  function chooseFile(chosen: File | undefined) {
    if (!chosen) return
    const error = getFileError(chosen)
    setFileError(error)
    if (!error) setFile(chosen)
    textRef.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      {file && (
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5 text-sm">
          <FileTextIcon aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {formatFileSize(file.size)}
          </span>
          <IconButton
            icon={XIcon}
            label="Remove"
            subject={file.name}
            type="button"
            disabled={isSending}
            onClick={() => {
              setFile(null)
              textRef.current?.focus()
            }}
          />
        </p>
      )}
      {fileError && (
        <div role="alert">
          <FieldMessage id="message-file-error" message={fileError} />
        </div>
      )}
      <div className="flex items-end gap-2">
        {allowFiles && (
          <>
            <IconButton
              icon={PaperclipIcon}
              label="Attach"
              subject="image or file"
              type="button"
              size="icon"
              disabled={isSending}
              onClick={() => fileRef.current?.click()}
            />
            <input
              ref={fileRef}
              type="file"
              hidden
              accept={chatFileTypes.join(",")}
              onChange={(event) => {
                chooseFile(event.target.files?.[0])
                // So that choosing the same file again still counts as a change.
                event.target.value = ""
              }}
            />
          </>
        )}
        <Textarea
          ref={textRef}
          rows={1}
          aria-label={label}
          placeholder="Write a message"
          className="max-h-32 min-h-9 flex-1 resize-none py-1.5"
          maxLength={MAX_MESSAGE_LENGTH}
          autoFocus={autoFocus}
          readOnly={isSending}
          value={text}
          onChange={(event) => changeText(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="submit"
          aria-disabled={isEmpty || isSending || isWaiting}
          className="aria-disabled:opacity-50"
        >
          {isSending ? <Spinner aria-hidden /> : <SendIcon aria-hidden />}
          {isSending ? "Sending" : "Send"}
        </Button>
      </div>
    </form>
  )
}
