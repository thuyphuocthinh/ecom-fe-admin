import { useEffect, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button, Tooltip } from "@/components/ui";
import { useAiAssistantChat } from "../hooks/useAiAssistantChat";
import { AiChatPanel } from "./AiChatPanel";

export function AiAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const {
    domain,
    sessionId,
    allowedDomains,
    messages,
    isStreaming,
    isReconnecting,
    isLoadingHistory,
    activeToolName,
    reconnectNotice,
    selectDomain,
    selectSession,
    sendMessage,
    retryLastFailed,
    decideApproval,
    uploadImage,
    stopStreaming,
    resetConversation,
  } = useAiAssistantChat();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (allowedDomains.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {isOpen && (
        <AiChatPanel
          domain={domain}
          sessionId={sessionId}
          allowedDomains={allowedDomains}
          messages={messages}
          isStreaming={isStreaming}
          isReconnecting={isReconnecting}
          isLoadingHistory={isLoadingHistory}
          activeToolName={activeToolName}
          reconnectNotice={reconnectNotice}
          onSelectDomain={selectDomain}
          onSelectSession={selectSession}
          onSend={sendMessage}
          onRetry={retryLastFailed}
          onApprovalDecision={decideApproval}
          onUploadImage={uploadImage}
          onStop={stopStreaming}
          onReset={resetConversation}
          onClose={() => setIsOpen(false)}
          onNavigate={() => setIsOpen(false)}
        />
      )}

      <div className="pointer-events-auto">
        <Tooltip
          content={isOpen ? "Thu gọn" : "Mở Trợ lý Vận hành AI"}
          side="left"
        >
          <Button
            variant="primary"
            size="icon-lg"
            shape="pill"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={
              isOpen
                ? "Thu gọn Trợ lý Vận hành AI"
                : "Mở Trợ lý Vận hành AI"
            }
            className="shadow-lg ring-1 ring-white/15"
          >
            <Icon name={isOpen ? "x" : "bot"} size={isOpen ? 20 : 24} />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
