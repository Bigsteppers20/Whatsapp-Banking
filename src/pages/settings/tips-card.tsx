import { H4 } from "@/components/typography"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

/** Advice shown beside a form. A list of tips gets bullets. */
export function TipsCard({
  title,
  tips,
}: {
  title: string
  tips: { title: string; text: string | string[] }[]
}) {
  return (
    <Card>
      <CardHeader>
        <H4>{title}</H4>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {tips.map((tip) => (
          <section key={tip.title} className="flex flex-col gap-1">
            <h5 className="font-medium">{tip.title}</h5>
            {Array.isArray(tip.text) ? (
              <ul className="list-disc pl-4 text-muted-foreground">
                {tip.text.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{tip.text}</p>
            )}
          </section>
        ))}
      </CardContent>
    </Card>
  )
}
