import React, { useEffect, useState } from "react"

import type { ReactNode } from "react"
import { Message } from "../types/index"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { atomDark } from "react-syntax-highlighter/dist/cjs/styles/prism"
import "./css/chatMessages.css"
import toast from 'react-hot-toast'

import like from "@/../public/like.svg"
import dislike from "@/../public/dislike.svg"
import copy from "@/../public/copy.svg"
import reload from "@/../public/reload.svg"
import smallLogo from "@/../public/logo-mini.png"
// Math support
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import "katex/dist/katex.min.css"

// Icons
import Image from "next/image"

interface ChatMessageProps {
  message: Message
  isTyping?: boolean // typing dots
  animateText?: boolean // animate assistant’s text
  onRegenerate?: () => void // callback for regenerate action
}
export default function ChatMessage({
  message,
  isTyping,
  animateText,
  onRegenerate,
}: ChatMessageProps) {
  const isUser = message.role === "user"
  // Split message into markdown segments, wrapping <think>...</think> in a styled span, and render each segment as markdown
  let segments: ReactNode[] = [];
  if (!isUser && typeof message.content === 'string' && message.content.includes('<think>')) {
    const regex = /<think>([\s\S]*?)<\/think>/g;
    let lastIndex = 0;
    let match;
    let idx = 0;
    while ((match = regex.exec(message.content)) !== null) {
      // Text before <think>
      if (match.index > lastIndex) {
        const before = message.content.slice(lastIndex, match.index);
        segments.push(
          <ReactMarkdown
            key={`before-${idx}`}
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              code: (props: any) => {
                const { inline, className, children, ...rest } = props;
                const m = /language-(\w+)/.exec(className || "");
                return !inline && m ? (
                  <SyntaxHighlighter
                    style={atomDark as any}
                    language={m[1]}
                    PreTag="div"
                    {...rest}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...rest}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {before}
          </ReactMarkdown>
        );
      }
      // <think>...</think> part
      segments.push(
        <span className="ai-think" key={`think-${idx}`}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              code: (props: any) => {
                const { inline, className, children, ...rest } = props;
                const m = /language-(\w+)/.exec(className || "");
                return !inline && m ? (
                  <SyntaxHighlighter
                    style={atomDark as any}
                    language={m[1]}
                    PreTag="div"
                    {...rest}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...rest}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {match[1]}
          </ReactMarkdown>
        </span>
      );
      lastIndex = regex.lastIndex;
      idx++;
    }
    // Any text after last </think>
    if (lastIndex < message.content.length) {
      const after = message.content.slice(lastIndex);
      segments.push(
        <ReactMarkdown
          key={`after-${idx}`}
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            code: (props: any) => {
              const { inline, className, children, ...rest } = props;
              const m = /language-(\w+)/.exec(className || "");
              return !inline && m ? (
                <SyntaxHighlighter
                  style={atomDark as any}
                  language={m[1]}
                  PreTag="div"
                  {...rest}
                >
                  {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...rest}>
                  {children}
                </code>
              );
            },
          }}
        >
          {after}
        </ReactMarkdown>
      );
    }
  } else {
    // No <think> tag, render whole message as markdown
    segments = [
      <ReactMarkdown
        key="plain"
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code: (props: any) => {
            const { inline, className, children, ...rest } = props;
            const m = /language-(\w+)/.exec(className || "");
            return !inline && m ? (
              <SyntaxHighlighter
                style={atomDark as any}
                language={m[1]}
                PreTag="div"
                {...rest}
              >
                {String(children).replace(/\n$/, "")}
              </SyntaxHighlighter>
            ) : (
              <code className={className} {...rest}>
                {children}
              </code>
            );
          },
        }}
      >
        {message.content}
      </ReactMarkdown>
    ];
  }

  // Message actions
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      toast.success('Message copied to clipboard')
    } catch (error) {
      toast.error('Failed to copy message')
    }
  }

  const handleLike = () => {
    toast.success('Message liked')
    // Add your like logic here
  }

  const handleDislike = () => {
    toast.success('Message disliked')
    // Add your dislike logic here
  }

  const handleRegenerate = () => {
    if (onRegenerate) {
      onRegenerate()
      toast.success('Regenerating response...')
    }
  }

  return (
    <div className="flex flex-col my-2 w-[100%]">
      <div
        className={`relative overflow-hidden w-[100%] rounded-lg text-[16px] my-[10px] text-[#F2F2F2] ${isUser
            ? "bg-[#26262C] ml-auto p-4 max-w-[70%] w-[auto] text-[14px] text-left"
            : "mr-auto text-left assistant-message w-full"
          }`}
      >
  {segments}
      </div>
      {!isTyping && !isUser ? (
        <div className="flex gap-3 items-center assistant-icons">
          <button
            className="hover:bg-gray-700 rounded transition-colors"
            aria-label="Like message"
          >
            <Image src={like} alt="Like" width={20} height={20} />
          </button>
          <button
            className="hover:bg-gray-700 rounded transition-colors"
            aria-label="Dislike message"
          >
            <Image src={dislike} alt="Dislike" width={20} height={20} />
          </button>
          <button
            className="hover:bg-gray-700 rounded transition-colors"
            aria-label="Copy message"
          >
            <Image src={copy} alt="Copy" width={20} height={20} />
          </button>
          <button
            className="hover:bg-gray-700 rounded transition-colors"
            aria-label="Regenerate response"
          >
            <Image src={reload} alt="Regenerate" width={20} height={20} />
          </button>
        </div>
      ) : (
        <div></div>
      )}
    </div>
  );
}
