import { create } from "zustand";

const TITLES_KEY = "chatgpt-clone-chat-titles";
const FEEDBACK_KEY = "chatgpt-clone-msg-feedback";

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export const useChatStore = create((set) => ({
  messagesByChatId: {},
  customTitles: readStorage(TITLES_KEY),
  messageFeedback: readStorage(FEEDBACK_KEY),

  setChatMessages: (chatId, messages) =>
    set((state) => ({
      messagesByChatId: {
        ...state.messagesByChatId,
        [chatId]: messages,
      },
    })),

  renameChat: (chatId, title) =>
    set((state) => {
      const trimmed = title.trim();
      const customTitles = { ...state.customTitles };
      if (trimmed) {
        customTitles[chatId] = trimmed;
      } else {
        delete customTitles[chatId];
      }
      writeStorage(TITLES_KEY, customTitles);
      return { customTitles };
    }),

  setMessageFeedback: (messageId, value) =>
    set((state) => {
      const messageFeedback = { ...state.messageFeedback };
      if (messageFeedback[messageId] === value) {
        delete messageFeedback[messageId];
      } else {
        messageFeedback[messageId] = value;
      }
      writeStorage(FEEDBACK_KEY, messageFeedback);
      return { messageFeedback };
    }),

  clearLocalPreferences: () => {
    writeStorage(TITLES_KEY, {});
    writeStorage(FEEDBACK_KEY, {});
    set({ customTitles: {}, messageFeedback: {} });
  },

  removeChat: (chatId) =>
    set((state) => {
      const messagesByChatId = { ...state.messagesByChatId };
      delete messagesByChatId[chatId];
      const customTitles = { ...state.customTitles };
      if (customTitles[chatId]) {
        delete customTitles[chatId];
        writeStorage(TITLES_KEY, customTitles);
      }
      return { messagesByChatId, customTitles };
    }),

  clearChats: () => set({ messagesByChatId: {} }),
}));
