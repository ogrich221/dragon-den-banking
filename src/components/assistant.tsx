import { Landmark, Mic, Volume2, VolumeX } from "lucide-react";
import { useRef, useState } from "react";

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";

type Recognition = {
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  }
}

type Turn = { id: number; role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["How do I open an account?", "What are the fees?", "How do I request a card?"];

export default function Assistant() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming">("ready");
  const [speak, setSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition;

  async function send(question: string) {
    const content = question.trim().slice(0, 500);
    if (!content || status !== "ready") return;
    const userTurn: Turn = { id: nextId.current++, role: "user", content };
    const replyId = nextId.current++;
    const history = [...turns, userTurn];
    setTurns(history);
    setText("");
    setStatus("submitted");
    const controller = new AbortController();
    abort.current = controller;
    let reply = "";
    const show = () => setTurns([...history, { id: replyId, role: "assistant", content: reply }]);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-12).map((turn) => ({ role: turn.role, content: turn.content.slice(0, 2000) })),
        }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(await response.text());
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        reply += chunk.value;
        setStatus("streaming");
        show();
      }
      if (speak && reply) window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
    } catch (error) {
      if (!controller.signal.aborted) {
        reply = error instanceof Error && error.message ? error.message : "The assistant is unavailable right now.";
        show();
      }
    }
    setStatus("ready");
  }

  function listen() {
    if (!Speech) return;
    const recognition = new Speech();
    recognition.lang = "en-US";
    recognition.onresult = (event) => setText(event.results[0]?.[0]?.transcript ?? "");
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  return (
    <div className="flex h-[32rem] flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-soft">
      <div className="flex items-center justify-between gap-3 border-b p-3">
        <div className="flex items-center gap-3">
          <span className="bg-navy-gradient grid size-9 place-items-center rounded-full">
            <Landmark aria-hidden="true" className="size-4" />
          </span>
          <div>
            <p className="text-sm font-bold">D&D Assistant</p>
            <p className="text-xs text-muted-foreground">General information only · AI replies can be wrong</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-pressed={speak}
          aria-label={speak ? "Stop reading replies aloud" : "Read replies aloud"}
          onClick={() => {
            window.speechSynthesis.cancel();
            setSpeak(!speak);
          }}
        >
          {speak ? <Volume2 /> : <VolumeX />}
        </Button>
      </div>
      <Conversation className="min-h-0">
        <ConversationContent>
          <Message from="assistant">
            <MessageContent>
              <MessageResponse>
                Hello! Ask me about accounts, fees, cards or how the demo works. Please don't share personal details.
              </MessageResponse>
            </MessageContent>
          </Message>
          {turns.map((turn) => (
            <Message key={turn.id} from={turn.role}>
              <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                <MessageResponse>{turn.content}</MessageResponse>
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <p className="animate-pulse text-sm text-muted-foreground">Thinking…</p>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="space-y-2 border-t p-3">
        {turns.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((item) => (
              <Button key={item} variant="secondary" size="sm" className="rounded-full" onClick={() => void send(item)}>
                {item}
              </Button>
            ))}
          </div>
        )}
        <PromptInput onSubmit={() => void send(text)}>
          <PromptInputTextarea
            value={text}
            maxLength={500}
            placeholder="Type your question"
            onChange={(event) => setText(event.currentTarget.value)}
          />
          <PromptInputFooter className="justify-end gap-2">
            {Speech && (
              <Button type="button" variant="ghost" size="icon" aria-label="Speak your question" aria-pressed={listening} onClick={listen}>
                <Mic className={listening ? "text-negative" : ""} />
              </Button>
            )}
            <PromptInputSubmit status={status} onStop={() => abort.current?.abort()} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
