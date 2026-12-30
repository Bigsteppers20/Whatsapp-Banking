import { DetailsCard } from "@/components/shared/details-card"
import { KeyValue } from "@/components/shared/key-value"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type StatusWord } from "@/components/shared/status-tone"
import type { Customer } from "@/customers/types"
import { formatDate } from "@/lib/format"
import { HistoryIcon, UserIcon } from "lucide-react"

function Status({ word }: { word: StatusWord }) {
  return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
}

export function InformationTab({ customer }: { customer: Customer }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <DetailsCard icon={UserIcon} title="Customer's information">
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
      <DetailsCard icon={HistoryIcon} title="Account timeline">
        <KeyValue label="Created at">{formatDate(customer.createdAt)}</KeyValue>
        <KeyValue label="Last updated">
          {formatDate(customer.updatedAt)}
        </KeyValue>
      </DetailsCard>
    </div>
  )
}
