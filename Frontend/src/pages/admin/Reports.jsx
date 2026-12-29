
import { useMemo, useState } from "react";
import {
  Search,
  Eye,
  Flag,
  Clock,
  CheckCircle,
  AlertTriangle,
  X,
  Calendar,
  User,
  MessageSquare,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

const initialReports = [
  {
    id: 1,
    reporterName: "Rahul Sharma",
    reportedName: "Vikram Reddy",
    reason: "Fake Profile",
    severity: "High",
    details:
      "The reported profile appears to contain incorrect personal information and suspicious photographs.",
    date: "2026-12-20",
    status: "Pending",
  },
  {
    id: 2,
    reporterName: "Priya Reddy",
    reportedName: "Arjun Kumar",
    reason: "Inappropriate Messages",
    severity: "Medium",
    details:
      "The user sent repeated unwanted messages even after being asked to stop.",
    date: "2026-12-19",
    status: "Under Review",
  },
  {
    id: 3,
    reporterName: "Sneha Patel",
    reportedName: "Karthik Rao",
    reason: "Fake Information",
    severity: "High",
    details:
      "The reported user may have provided incorrect professional and educational details.",
    date: "2026-12-18",
    status: "Pending",
  },
  {
    id: 4,
    reporterName: "Ananya Sharma",
    reportedName: "Rahul Verma",
    reason: "Harassment",
    severity: "High",
    details:
      "The reporter has complained about repeated unwanted contact.",
    date: "2026-12-17",
    status: "Resolved",
  },
  {
    id: 5,
    reporterName: "Meera Reddy",
    reportedName: "Sandeep Kumar",
    reason: "Suspicious Activity",
    severity: "Low",
    details:
      "The profile activity appears unusual and requires verification.",
    date: "2026-12-16",
    status: "Pending",
  },
];

function Reports() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [reports, setReports] = useState(() => {
    try {
      const savedReports = localStorage.getItem("twoheartsAdminReports");
      return savedReports ? JSON.parse(savedReports) : initialReports;
    } catch {
      return initialReports;
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);

  const saveReports = (updatedReports) => {
    setReports(updatedReports);
    localStorage.setItem(
      "twoheartsAdminReports",
      JSON.stringify(updatedReports)
    );
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchMatch =
        report.reporterName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        report.reportedName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        report.reason.toLowerCase().includes(searchTerm.toLowerCase());

      const statusMatch =
        statusFilter === "All" || report.status === statusFilter;

      const severityMatch =
        severityFilter === "All" || report.severity === severityFilter;

      return searchMatch && statusMatch && severityMatch;
    });
  }, [reports, searchTerm, statusFilter, severityFilter]);

  const updateReportStatus = (id, newStatus) => {
    const updatedReports = reports.map((report) =>
      report.id === id ? { ...report, status: newStatus } : report
    );

    saveReports(updatedReports);

    if (selectedReport?.id === id) {
      setSelectedReport({ ...selectedReport, status: newStatus });
    }
  };

  const pendingCount = reports.filter(
    (report) => report.status === "Pending"
  ).length;

  const reviewCount = reports.filter(
    (report) => report.status === "Under Review"
  ).length;

  const resolvedCount = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const getStatusClass = (status) => {
    if (status === "Resolved") return "resolved";
    if (status === "Under Review") return "review";
    return "pending";
  };

  return (
    <div className="admin-layout">
      <AdminSidebar
        isOpen={isSidebarOpen}
        closeSidebar={() => setIsSidebarOpen(false)}
      />

      <main className="admin-main">
        <AdminNavbar openSidebar={() => setIsSidebarOpen(true)} />

        <div className="admin-content">
          <div className="admin-page-heading">
            <div>
              <h1>Reports Management</h1>
              <p>Review and manage reported accounts and complaints.</p>
            </div>

            <div className="reports-total">
              <Flag size={17} />
              {reports.length} Total Reports
            </div>
          </div>

          <div className="reports-stats">
            <div className="reports-stat-card">
              <div className="reports-stat-icon pending-icon">
                <AlertTriangle size={22} />
              </div>
              <div>
                <p>Pending Reports</p>
                <h2>{pendingCount}</h2>
              </div>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon review-icon">
                <Clock size={22} />
              </div>
              <div>
                <p>Under Review</p>
                <h2>{reviewCount}</h2>
              </div>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon resolved-icon">
                <CheckCircle size={22} />
              </div>
              <div>
                <p>Resolved Reports</p>
                <h2>{resolvedCount}</h2>
              </div>
            </div>
          </div>

          <div className="reports-panel">
            <div className="reports-panel-heading">
              <div>
                <h2>Reported Accounts</h2>
                <p>Review complaints submitted by members.</p>
              </div>
            </div>

            <div className="reports-filters">
              <div className="reports-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search reporter, user or reason..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="All">All Severity</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="reports-table-wrapper">
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>Reporter</th>
                    <th>Reported User</th>
                    <th>Reason</th>
                    <th>Severity</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReports.length > 0 ? (
                    filteredReports.map((report) => (
                      <tr key={report.id}>
                        <td>
                          <div className="reports-user">
                            <div className="reports-avatar">
                              {report.reporterName.charAt(0)}
                            </div>
                            <span>{report.reporterName}</span>
                          </div>
                        </td>

                        <td>{report.reportedName}</td>
                        <td>{report.reason}</td>

                        <td>
                          <span
                            className={`reports-severity ${report.severity.toLowerCase()}`}
                          >
                            {report.severity}
                          </span>
                        </td>

                        <td>{report.date}</td>

                        <td>
                          <span
                            className={`reports-status ${getStatusClass(
                              report.status
                            )}`}
                          >
                            {report.status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="reports-view-btn"
                            onClick={() => setSelectedReport(report)}
                            title="View report"
                          >
                            <Eye size={17} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="reports-empty">
                        No reports found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {selectedReport && (
            <div
              className="reports-modal-overlay"
              onClick={() => setSelectedReport(null)}
            >
              <div
                className="reports-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="reports-modal-header">
                  <div>
                    <h2>Report Details</h2>
                    <p>Report ID: #{selectedReport.id}</p>
                  </div>

                  <button
                    className="reports-close-btn"
                    onClick={() => setSelectedReport(null)}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="reports-modal-body">
                  <div className="reports-detail-item">
                    <User size={18} />
                    <div>
                      <small>Reported By</small>
                      <strong>{selectedReport.reporterName}</strong>
                    </div>
                  </div>

                  <div className="reports-detail-item">
                    <Flag size={18} />
                    <div>
                      <small>Reported User</small>
                      <strong>{selectedReport.reportedName}</strong>
                    </div>
                  </div>

                  <div className="reports-detail-item">
                    <MessageSquare size={18} />
                    <div>
                      <small>Reason</small>
                      <strong>{selectedReport.reason}</strong>
                    </div>
                  </div>

                  <div className="reports-detail-item">
                    <Calendar size={18} />
                    <div>
                      <small>Reported Date</small>
                      <strong>{selectedReport.date}</strong>
                    </div>
                  </div>

                  <div className="reports-description">
                    <small>Complaint Details</small>
                    <p>{selectedReport.details}</p>
                  </div>

                  <div className="reports-detail-item">
                    <AlertTriangle size={18} />
                    <div>
                      <small>Severity</small>
                      <strong>{selectedReport.severity}</strong>
                    </div>
                  </div>

                  <div className="reports-detail-item">
                    <Clock size={18} />
                    <div>
                      <small>Current Status</small>
                      <strong>{selectedReport.status}</strong>
                    </div>
                  </div>
                </div>

                <div className="reports-modal-actions">
                  {selectedReport.status !== "Under Review" &&
                    selectedReport.status !== "Resolved" && (
                      <button
                        className="reports-review-btn"
                        onClick={() =>
                          updateReportStatus(
                            selectedReport.id,
                            "Under Review"
                          )
                        }
                      >
                        <Clock size={16} />
                        Mark Under Review
                      </button>
                    )}

                  {selectedReport.status !== "Resolved" && (
                    <button
                      className="reports-resolve-btn"
                      onClick={() =>
                        updateReportStatus(selectedReport.id, "Resolved")
                      }
                    >
                      <CheckCircle size={16} />
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Reports;
