import { useState } from "react";

import { Panel, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { editContent } from "@/lib/demo-admin";
import { formatCredits, parseAmount } from "@/lib/demo-bank";
import type { Content } from "@/lib/demo-content";
import { commit, getBank, now, useBank } from "@/lib/demo-store";

const save = (what: string, patch: Partial<Content>) => commit(editContent(getBank(), what, patch, now()), `${what} saved`);

type Field = readonly [label: string, multiline?: boolean];

/** One collapsible record with plain text fields. */
function RowEditor({
  heading,
  fields,
  initial,
  onSave,
  onDelete,
}: {
  heading: string;
  fields: readonly Field[];
  initial: string[];
  onSave: (values: string[]) => void;
  onDelete?: () => void;
}) {
  const [values, setValues] = useState(initial);
  return (
    <details className="rounded-xl border p-3">
      <summary className="cursor-pointer text-sm font-bold">{heading}</summary>
      <div className="mt-3 space-y-3">
        {fields.map(([label, multiline = false], index) => (
          <TextField
            key={label}
            label={label}
            multiline={multiline}
            value={values[index] ?? ""}
            onChange={(value) => setValues(values.map((old, i) => (i === index ? value : old)))}
          />
        ))}
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onSave(values)}>Save</Button>
          {onDelete && <Button size="sm" variant="outline" onClick={onDelete}>Delete</Button>}
        </div>
      </div>
    </details>
  );
}

export function AdminContent() {
  const { content } = useBank();
  const { banner, features, articles, faqs } = content;
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">Changes show on the homepage in this browser tab only.</p>
      <Panel title="Homepage">
        <div className="space-y-2">
          <RowEditor
            heading="Headline and introduction"
            fields={[["Headline"], ["Highlighted words"], ["Introduction", true]]}
            initial={[content.heroTitle, content.heroHighlight, content.heroText]}
            onSave={([heroTitle = "", heroHighlight = "", heroText = ""]) => save("Homepage headline", { heroTitle, heroHighlight, heroText })}
          />
          <RowEditor
            heading="Promotional banner"
            fields={[["Banner text"]]}
            initial={[banner.text]}
            onSave={([text = ""]) => save("Banner", { banner: { ...banner, text } })}
          />
          <Button size="sm" variant="outline" onClick={() => save("Banner", { banner: { ...banner, visible: !banner.visible } })}>
            {banner.visible ? "Hide banner" : "Show banner"}
          </Button>
        </div>
      </Panel>
      <Panel title="Banking features">
        <div className="space-y-2">
          {features.map((feature) => (
            <RowEditor
              key={feature.id}
              heading={feature.title}
              fields={[["Title"], ["Description", true]]}
              initial={[feature.title, feature.text]}
              onSave={([title = "", text = ""]) => save("Feature", { features: features.map((f) => (f.id === feature.id ? { ...f, title, text } : f)) })}
            />
          ))}
        </div>
      </Panel>
      <Panel title="Financial articles">
        <div className="space-y-2">
          {articles.map((article) => (
            <RowEditor
              key={article.slug}
              heading={article.title}
              fields={[["Title"], ["Category"], ["Short description"], ["Article text", true]]}
              initial={[article.title, article.category, article.summary, article.body]}
              onSave={([title = "", category = "", summary = "", body = ""]) =>
                save("Article", { articles: articles.map((a) => (a.slug === article.slug ? { ...a, title, category, summary, body } : a)) })
              }
              onDelete={() => save("Article list", { articles: articles.filter((a) => a.slug !== article.slug) })}
            />
          ))}
          <Button
            size="sm"
            onClick={() =>
              save("Article list", {
                articles: [
                  ...articles,
                  { slug: `article-${Date.now()}`, title: "New article", category: "Updates", summary: "Short description", body: "Write the article here.", icon: "bell", tone: "blue", date: now().slice(0, 10) },
                ],
              })
            }
          >
            Publish new article
          </Button>
        </div>
      </Panel>
      <Panel title="FAQs">
        <div className="space-y-2">
          {faqs.map((faq) => (
            <RowEditor
              key={faq.id}
              heading={faq.question}
              fields={[["Question"], ["Answer", true]]}
              initial={[faq.question, faq.answer]}
              onSave={([question = "", answer = ""]) => save("FAQ", { faqs: faqs.map((f) => (f.id === faq.id ? { ...f, question, answer } : f)) })}
              onDelete={() => save("FAQ list", { faqs: faqs.filter((f) => f.id !== faq.id) })}
            />
          ))}
          <Button size="sm" onClick={() => save("FAQ list", { faqs: [...faqs, { id: `q-${Date.now()}`, question: "New question", answer: "Answer" }] })}>
            Add question
          </Button>
        </div>
      </Panel>
    </div>
  );
}

export function AdminPlans() {
  const { plans } = useBank().content;
  return (
    <Panel title="Account types, fees and limits">
      <div className="space-y-2">
        {plans.map((plan) => (
          <RowEditor
            key={plan.id}
            heading={`${plan.name} · ${formatCredits(plan.monthlyFee)} a month · limit ${formatCredits(plan.limit)}`}
            fields={[["Name"], ["Monthly fee ($)"], ["Limit per payment ($)"], ["Transfer fees"], ["Card fees"], ["Eligibility"], ["Benefits (one per line)", true]]}
            initial={[plan.name, String(plan.monthlyFee / 100), String(plan.limit / 100), plan.transferFee, plan.cardFee, plan.eligibility, plan.benefits.join("\n")]}
            onSave={([name = "", fee = "", limit = "", transferFee = "", cardFee = "", eligibility = "", benefits = ""]) =>
              save("Pricing", {
                plans: plans.map((p) =>
                  p.id === plan.id
                    ? { ...p, name, transferFee, cardFee, eligibility, monthlyFee: parseAmount(fee) ?? 0, limit: parseAmount(limit) ?? p.limit, benefits: benefits.split("\n").filter(Boolean) }
                    : p,
                ),
              })
            }
          />
        ))}
      </div>
    </Panel>
  );
}
