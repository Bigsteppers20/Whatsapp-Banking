import type { ReactNode } from "react"

import { KeyValue } from "@/components/shared/key-value"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type StatusWord } from "@/components/shared/status-tone"
import { H4 } from "@/components/typography"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import type { Customer } from "@/customers/types"
import { formatDate } from "@/lib/format"

function DetailsCard({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <H4>{title}</H4>
      </CardHeader>
      <CardContent>
        <dl>{children}</dl>
      </CardContent>
    </Card>
  )
}

function Status({ word }: { word: StatusWord }) {
  return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
}

export function InformationTab({ customer }: { customer: Customer }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <DetailsCard title="Customer's information">
        <KeyValue label="Full name">{customer.name ?? "No name"}</KeyValue>
        <KeyValue label="Phone number">
          <span className="tabular-nums">{customer.phone}</span>
        </KeyValue>
        <KeyValue label="Account status">
          <Status word="Active" />
        </KeyValue>
        <KeyValue label="Verification status">
          <Status word={customer.verified ? "Verified" : "Not verified"} />
        </KeyValue>
        <KeyValue label="Blacklist status">
          {customer.blacklisted ? (
            <Status word="Blacklisted" />
          ) : (
            "Not blacklisted"
          )}
        </KeyValue>
      </DetailsCard>
      <DetailsCard title="Account timeline">
        <KeyValue label="Created at">{formatDate(customer.createdAt)}</KeyValue>
        <KeyValue label="Last updated">
          {formatDate(customer.updatedAt)}
        </KeyValue>
      </DetailsCard>
    </div>
  )
}
