import { useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"
import { getCustomerLabel, type CustomerSummary } from "@/customers/types"
import { useCustomerList } from "@/customers/use-customers"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

const SUGGESTIONS = 10

/** Finds a customer by name or phone. The service does the searching. */
export function CustomerPicker({
  id,
  value,
  onChange,
}: {
  id: string
  value: CustomerSummary | null
  onChange: (customer: CustomerSummary | null) => void
}) {
  const [text, setText] = useState(value ? getCustomerLabel(value) : "")
  // The name of the chosen customer is not a search.
  const isSearch = !value || text !== getCustomerLabel(value)
  const query = useCustomerList({
    search: useDebouncedValue(isSearch ? text.trim() : ""),
    status: "all",
    page: 1,
    pageSize: SUGGESTIONS,
  })

  return (
    <Field>
      <FieldLabel htmlFor={id}>Select or search customer</FieldLabel>
      <Combobox
        items={query.data?.items ?? []}
        filter={null}
        value={value}
        onValueChange={onChange}
        inputValue={text}
        onInputValueChange={setText}
        itemToStringLabel={(item: CustomerSummary) => getCustomerLabel(item)}
        isItemEqualToValue={(a, b) => a.id === b.id}
      >
        <ComboboxInput
          id={id}
          placeholder="Click to select or type to search"
          showClear={value !== null}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {query.isPending
              ? "Loading customers"
              : query.isError
                ? "Customers could not be loaded"
                : "No customers match your search"}
          </ComboboxEmpty>
          <ComboboxList>
            {(customer: CustomerSummary) => (
              <ComboboxItem key={customer.id} value={customer}>
                <div>
                  <p>{customer.name ?? "No name"}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {customer.phone}
                  </p>
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
