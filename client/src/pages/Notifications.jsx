import { useState } from "react";
import {
  Bell,
  Calendar,
  BriefcaseBusiness,
  CheckCheck,
  Trash2
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    title: "New Matching Tender",
    message: "A new IT Services tender may match your business profile.",
    time: "2 hours ago",
    type: "tender",
    read: false
  },
  {
    id: 2,
    title: "Tender Deadline Approaching",
    message: "Website Development tender closes on 20 November 2026.",
    time: "5 hours ago",
    type: "deadline",
    read: false
  },
  {
    id: 3,
    title: "Business Profile Reminder",
    message: "Complete your business profile to improve tender matching.",
    time: "Yesterday",
    type: "profile",
    read: true
  },
  {
    id: 4,
    title: "New Tender Opportunity",
    message: "A new computer equipment supply opportunity is available.",
    time: "Yesterday",
    type: "tender",
    read: true
  }
];

function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const removeNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const getIcon = (type) => {
    if (type === "deadline") return <Calendar size={20} />;
    if (type === "profile") return <BriefcaseBusiness size={20} />;
    return <Bell size={20} />;
  };

  return (
    <div className="notification-page">
      <div className="notification-header">
        <div>
          <p className="dashboard-label">UPDATES CENTER</p>
          <h1>Notifications</h1>
          <p>Stay informed about your tender opportunities.</p>
        </div>

        <button onClick={markAllRead} className="mark-read-button">
          <CheckCheck size={17} />
          Mark All as Read
        </button>
      </div>

      <div className="notification-summary">
        <Bell size={24} />
        <div>
          <strong>{unreadCount}</strong>
          <span>Unread Notifications</span>
        </div>
      </div>

      <div className="notification-list">
        {notifications.length > 0 ? (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`notification-card ${!item.read ? "unread" : ""}`}
            >
              <div className={`notification-icon ${item.type}`}>
                {getIcon(item.type)}
              </div>

              <div className="notification-content">
                <h3>{item.title}</h3>
                <p>{item.message}</p>
                <span>{item.time}</span>
              </div>

              <div className="notification-actions">
                {!item.read && <span className="unread-dot"></span>}

                <button
                  onClick={() => removeNotification(item.id)}
                  title="Delete notification"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-notifications">
            <Bell size={40} />
            <h3>No Notifications</h3>
            <p>You are all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
