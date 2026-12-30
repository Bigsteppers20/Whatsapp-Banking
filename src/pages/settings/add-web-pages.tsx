import { useRef, useState, type FormEvent } from "react"
import { GlobeIcon, PlusIcon, XIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { IconButton } from "@/components/shared/icon-button"
import { SectionHeader } from "@/components/shared/section-header"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { Muted } from "@/components/typography"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAddWebPages } from "@/knowledge/use-knowledge"
import { isWebUrl } from "@/lib/form"
import { TipsCard } from "@/pages/settings/tips-card"

const WEB_PAGES_PATH = "/settings/knowledge-base?view=web-pages"

const tips = [
  {
    title: "How it works",
    text: "This tool allows you to add web page content to your vector index. The system will crawl each URL and extract the text content for vectorization and semantic search.",
  },
  {
    title: "URL requirements",
    text: [
      "Enter complete URLs including http:// or https://",
      "Public web pages that don't require authentication",
      "Pages with text content that can be extracted",
    ],
  },
]

export function AddWebPagesPage() {
  const navigate = useNavigate()
  const mutation = useAddWebPages()
  const [text, setText] = useState("")
  const [urls, setUrls] = useState<string[]>([])
  const [error, setError] = useState<string>()
  const inputRef = useRef<HTMLInputElement>(null)

  function refuse(message: string) {
    setError(message)
    inputRef.current?.focus()
    return null
  }

  /** Moves what was typed into the list. Null if it is not a usable URL. */
  function addTyped() {
    const url = text.trim()
    if (!url) return refuse("Enter a URL")
    if (!/^https?:\/\//i.test(url)) {
      return refuse("Start the URL with http:// or https://")
    }
    if (!isWebUrl(url)) {
      return refuse("Enter a complete URL, like https://example.com/faqs")
    }
    if (urls.includes(url)) return refuse("This URL is already in the list")

    const next = [...urls, url]
    setUrls(next)
    setText("")
    setError(undefined)
    return next
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    addTyped()
    inputRef.current?.focus()
  }

  function save() {
    if (mutation.isPending) return
    if (!text.trim() && urls.length === 0) {
      refuse("At least one web page URL is required")
      return
    }
    // A URL that was typed but not added yet still counts.
    const all = text.trim() ? addTyped() : urls
    if (!all) return
    mutation.mutate(all, {
      onSuccess: () => void navigate(WEB_PAGES_PATH, { replace: true }),
    })
  }

  return (
    <PortalPage
      title="Add web pages"
      parents={[
        { label: "Settings", to: "/settings" },
        { label: "Knowledge base", to: WEB_PAGES_PATH },
      ]}
    >
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <Card>
          <SectionHeader icon={GlobeIcon} title="Web page URLs" />
          <CardContent className="flex flex-col gap-4">
            <form
              noValidate
              onSubmit={handleAdd}
              className="flex flex-col items-start gap-4"
            >
              <TextField
                ref={inputRef}
                id="url"
                label="Web page URL"
                type="url"
                placeholder="Add web page URL"
                hint="Enter a complete URL including http:// or https://"
                autoComplete="off"
                value={text}
                onChange={(event) => setText(event.target.value)}
                error={error}
              />
              <Button type="submit" variant="outline">
                <PlusIcon aria-hidden />
                Add URL
              </Button>
            </form>
            {urls.length > 0 ? (
              <ul aria-label="Web pages to add">
                {urls.map((url) => (
                  <li
                    key={url}
                    className="flex items-center justify-between gap-4 border-t py-2"
                  >
                    <span className="min-w-0 break-words">{url}</span>
                    <IconButton
                      icon={XIcon}
                      label="Remove"
                      subject={url}
                      onClick={() =>
                        setUrls(urls.filter((item) => item !== url))
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <Muted>
                No URLs added yet. At least one web page URL is required.
              </Muted>
            )}
            <div className="flex justify-end gap-2">
              <Link
                to={WEB_PAGES_PATH}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancel
              </Link>
              <SubmitButton
                type="button"
                pending={mutation.isPending}
                pendingLabel="Adding"
                onClick={save}
              >
                <GlobeIcon aria-hidden />
                Add web pages
              </SubmitButton>
            </div>
          </CardContent>
        </Card>
        <TipsCard title="About adding web pages" tips={tips} />
      </div>
    </PortalPage>
  )
}
