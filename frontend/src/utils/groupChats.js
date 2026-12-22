/**
 * Group chat conversations into:
 * Today, Yesterday, Previous 7 Days, Older
 */
export function groupChatsByDate(chats) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfSevenDaysAgo = new Date(startOfToday);
  startOfSevenDaysAgo.setDate(startOfSevenDaysAgo.getDate() - 7);

  const groups = [
    { key: "today", label: "Today", items: [] },
    { key: "yesterday", label: "Yesterday", items: [] },
    { key: "week", label: "Previous 7 Days", items: [] },
    { key: "older", label: "Older", items: [] },
  ];

  for (const chat of chats) {
    const rawDate = chat.updatedAt || chat.createdAt;
    if (!rawDate) {
      groups[0].items.push(chat);
      continue;
    }

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) {
      groups[3].items.push(chat);
      continue;
    }

    if (date >= startOfToday) {
      groups[0].items.push(chat);
    } else if (date >= startOfYesterday) {
      groups[1].items.push(chat);
    } else if (date >= startOfSevenDaysAgo) {
      groups[2].items.push(chat);
    } else {
      groups[3].items.push(chat);
    }
  }

  return groups.filter((group) => group.items.length > 0);
}
