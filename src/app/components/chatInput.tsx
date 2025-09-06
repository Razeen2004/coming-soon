import { useState } from 'react';
import { debounce } from 'lodash';
import { RiLoader2Fill } from "react-icons/ri";
import Image from 'next/image';
import sendIcon from "@/../public/submit-icon.svg";

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
    const [input, setInput] = useState('');

    const debouncedSend = debounce((content: string) => {
        if (content.trim()) {
            onSend(content);
            setInput('');
        }
    }, 1000);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        debouncedSend(input);
    };

    return (
        <div className='input-area'>
            {/* Chat input box */}
            <form
                onSubmit={handleSubmit}
                className="p-4 border rounded-tl-[12px] rounded-tr-[12px] border-[#262628] border-[2px]"
            >
                <div className="max-w-3xl mx-auto flex">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything…"
                        className="flex-1 p-2 focus:outline-none text-[16px] text-[#F2F2F2] bg-transparent text-input"
                        disabled={disabled}
                    />
                    <button
                        type="submit"
                        className="bg-[transparent] w-[40px] h-[40px] mt-auto disabled:opacity-50 submit-button flex items-center justify-center aspect-square"
                        disabled={disabled || !input.trim()}
                    >
                        {disabled
                            ? <RiLoader2Fill className="text-[#F2F2F2] text-[20px]" />
                            : <Image src={sendIcon} alt="send icon" />
                        }
                    </button>
                </div>
            </form>

            {/* Disclaimer */}
            <p className="p-2 border border-[#262628] border-[2px] border-t-[0px] 
                          w-[100%] mx-auto 
                          text-[14px] text-[#999999] text-center">
                AI can make mistakes, so double-check it
            </p>
        </div>
    );
}
