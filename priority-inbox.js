import { getAuthToken } from './Auth.js';

// ================= FIXED EXPORT =================
export const TYPE_WEIGHTS = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

// Priority weights order
const TYPE_PRIORITY_ORDER = ['Placement', 'Result', 'Event'];

/**
 * Calculate priority score
 */
export function calculatePriorityScore(notification) {
  const typeWeight = TYPE_WEIGHTS[notification.Type] || 0;

  const notificationTime = new Date(notification.Timestamp).getTime();
  const now = new Date().getTime();
  const hoursAgo = (now - notificationTime) / (1000 * 60 * 60);

  const recencyScore = Math.max(0, 100 - (hoursAgo * 10));

  return (typeWeight * 1000) + recencyScore;
}

/**
 * Fetch notifications
 */
export async function fetchNotifications() {
  const apiUrl = 'http://20.207.122.201/evaluation-service/notifications';

  try {
    const token = await getAuthToken();

    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(apiUrl, { method: 'GET', headers });

    if (!response.ok) {
      throw new Error(`API returned status: ${response.status}`);
    }

    const data = await response.json();
    return data.notifications || [];
  } catch (error) {
    console.error('Error fetching notifications:', error.message);
    return [];
  }
}

/**
 * Get top N
 */
export function getTopPriorityNotifications(notifications, topN = 10) {
  return notifications
    .map(n => ({
      ...n,
      priorityScore: calculatePriorityScore(n)
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, topN);
}

/**
 * Priority Inbox
 */
export class PriorityInbox {
  constructor(maxSize = 10) {
    this.maxSize = maxSize;
    this.allNotifications = new Map();
    this.topNotifications = [];
  }

  addNotification(notification) {
    if (!notification || !notification.ID) return;

    const id = notification.ID;

    const notificationWithScore = {
      ...notification,
      priorityScore: calculatePriorityScore(notification),
      isRead: notification.isRead || false
    };

    this.allNotifications.set(id, notificationWithScore);

    this.topNotifications = this.topNotifications.filter(n => n.ID !== id);

    if (!notificationWithScore.isRead) {
      this.topNotifications.push(notificationWithScore);
    }

    this.topNotifications.sort((a, b) => b.priorityScore - a.priorityScore);

    if (this.topNotifications.length > this.maxSize) {
      this.topNotifications = this.topNotifications.slice(0, this.maxSize);
    }
  }

  addNotifications(list) {
    list.forEach(n => this.addNotification(n));
  }

  getTopNotifications() {
    return [...this.topNotifications];
  }

  getTotalCount() {
    return this.allNotifications.size;
  }

  markAsRead(id) {
    const n = this.allNotifications.get(id);
    if (n) {
      n.isRead = true;
      this.topNotifications = this.topNotifications.filter(x => x.ID !== id);
    }
  }

  clear() {
    this.allNotifications.clear();
    this.topNotifications = [];
  }
}