export const STATUS_OPTIONS = [
  { value: "all", label: "All Inquiries" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal-sent", label: "Proposal Sent" },
  { value: "in-progress", label: "In Progress" },
  { value: "invoice-sent", label: "Invoice Sent" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
  { value: "not-interested", label: "Not Interested" },
];

export const getStatusColor = (status) => {
  switch (status) {
    case "new":
      return { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200" };
    case "contacted":
      return { bg: "bg-indigo-100", text: "text-indigo-800", border: "border-indigo-200" };
    case "qualified":
      return { bg: "bg-teal-100", text: "text-teal-800", border: "border-teal-200" };
    case "proposal-sent":
      return { bg: "bg-cyan-100", text: "text-cyan-800", border: "border-cyan-200" };
    case "in-progress":
      return { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-200" };
    case "invoice-sent":
      return { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200" };
    case "won":
      return { bg: "bg-green-100", text: "text-green-800", border: "border-green-200" };
    case "lost":
      return { bg: "bg-red-100", text: "text-red-800", border: "border-red-200" };
    case "not-interested":
      return { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-200" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-200" };
  }
};
