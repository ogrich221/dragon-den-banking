import { useState } from "react";

import { Panel, SelectField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { answerTicket, editContent, setFlagThreshold, setRole } from "@/lib/demo-admin";
import { formatCredits, formatDay, parseAmount, ROLES, type Ticket } from "@/lib/demo-bank";
import { commit, getBank, now, setBank, useBank } from "@/lib/demo-store";

export function AdminServices() {
  const { bills, cards } = useBank().content;
  return (
    <div className="space-y-5">
      <Panel title="Virtual card designs">
        {cards.map((card) => (
          <label key={card.id} className="flex items-center justify-between gap-3 border-b py-3 text-sm font-semibold last:border-0">
            {card.name}
            <Switch
              checked={card.enabled}
              onCheckedChange={(enabled) =>
                commit(editContent(getBank(), "Card designs", { cards: cards.map((c) => (c.id === card.id ? { ...c, enabled } : c)) }, now()), "Card design updated")
              }
            />
          </label>
        ))}
      </Panel>
      <Panel title="Bill payment categories">
        <div className="grid gap-x-6 sm:grid-cols-2">
          {bills.map((bill) => (
            <label key={bill.id} className="flex items-center justify-between gap-3 border-b py-2 text-sm">
              {bill.name}
              <Switch
                checked={bill.enabled}
                onCheckedChange={(enabled) =>
                  commit(editContent(getBank(), "Bill categories", { bills: bills.map((b) => (b.id === bill.id ? { ...b, enabled } : b)) }, now()), "Category updated")
                }
              />
            </label>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function TicketCard({ ticket }: { ticket: Ticket }) {
  const bank = useBank();
  const [reply, setReply] = useState("");
  return (
    <Panel title={ticket.subject}>
      <p className="text-xs text-muted-foreground">
        {bank.customers.find((c) => c.id === ticket.customerId)?.name} · {formatDay(ticket.at)} · {ticket.open ? "Open" : "Answered"}
      </p>
      <p className="mt-2 text-sm">{ticket.message}</p>
      {ticket.open ? (
        <div className="mt-3 space-y-3">
          <TextField label="Reply" value={reply} onChange={setReply} multiline />
          <Button size="sm" onClick={() => commit(answerTicket(getBank(), ticket.id, reply, now()), "Reply sent")}>Send reply</Button>
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-muted p-3 text-sm">{ticket.reply}</p>
      )}
    </Panel>
  );
}

export function AdminSupport() {
  const { tickets } = useBank();
  if (tickets.length === 0) return <Panel title="Support requests"><p className="text-sm text-muted-foreground">No requests yet.</p></Panel>;
  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}

export function AdminSecurity() {
  const bank = useBank();
  const [threshold, setThreshold] = useState(String(bank.settings.flagThreshold / 100));
  return (
    <div className="space-y-5">
      <Panel title="Administrator roles">
        <SelectField
          label="Act as (practice sign-in)"
          value={bank.settings.actingStaffId}
          onChange={(actingStaffId) => setBank({ ...getBank(), settings: { ...getBank().settings, actingStaffId } })}
          options={bank.staff.map((m) => [m.id, `${m.name} · ${m.role}`] as const)}
        />
        <p className="my-3 text-xs text-muted-foreground">
          Owner: everything. Manager: customers, content and support. Support: tickets. Viewer: read only.
        </p>
        {bank.staff.map((member) => (
          <SelectField
            key={member.id}
            label={`Role of ${member.name}`}
            value={member.role}
            onChange={(value) => {
              const role = ROLES.find((r) => r === value);
              if (role) commit(setRole(getBank(), member.id, role, now()), "Role updated");
            }}
            options={ROLES.map((r) => [r, r] as const)}
          />
        ))}
      </Panel>
      <Panel title="Security settings">
        <div className="max-w-sm space-y-3">
          <TextField label="Flag payments at or above (¤)" value={threshold} onChange={setThreshold} decimal />
          <Button size="sm" onClick={() => {
            const cents = parseAmount(threshold);
            if (cents) commit(setFlagThreshold(getBank(), cents, now()), "Review threshold saved");
          }}>
            Save (now {formatCredits(bank.settings.flagThreshold)})
          </Button>
        </div>
      </Panel>
      <Panel title="Audit log">
        {bank.audit.length === 0 ? (
          <p className="text-sm text-muted-foreground">Admin changes will be listed here.</p>
        ) : (
          <ul className="text-sm">
            {bank.audit.map((record) => (
              <li key={record.id} className="border-b py-2 last:border-0">
                <b>{record.action}</b>
                <span className="block text-xs text-muted-foreground">
                  {record.actor} · {formatDay(record.at)} {record.at.slice(11, 16)} UTC
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
