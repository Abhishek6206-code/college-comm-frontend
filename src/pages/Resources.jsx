import React, { useContext, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import AppContext from "../context/AppContext";

const Resources = () => {
  const { appState, fetchResources, uploadResource, deleteResource } = useContext(AppContext);

  const [filters, setFilters] = useState({
    course: "",
    year: "",
    subject: "",
    type: "",
  });

  const [displayedResources, setDisplayedResources] = useState([]);

  const [newResource, setNewResource] = useState({
    title: "",
    course: "",
    year: "",
    subject: "",
    type: "notes",
    file: null,
  });

  useEffect(() => {
    // fetch once on mount
    fetchResources().catch(err => console.warn("fetchResources error:", err));
  }, [fetchResources]);

  // compute displayedResources whenever appState.resources or filters change
  useEffect(() => {
    const all = Array.isArray(appState.resources) ? appState.resources : [];

    const filtered = all.filter((r) => {
      // course & year & type are exact matches if provided
      if (filters.course && r.course !== filters.course) return false;
      if (filters.year && r.year !== filters.year) return false;
      if (filters.type && r.type !== filters.type) return false;

      // subject: partial, case-insensitive match
      if (filters.subject) {
        const subjFilter = filters.subject.trim().toLowerCase();
        const subj = (r.subject || "").toLowerCase();
        if (!subj.includes(subjFilter)) return false;
      }

      return true;
    });

    setDisplayedResources(filtered);
  }, [appState.resources, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    // Just update filters — filtering is done locally in the useEffect above.
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleUpload = async (e) => {
    try {
      e.preventDefault();
      if (!newResource.file) {
        alert("Please choose a file");
        return;
      }

      const fd = new FormData();
      fd.append("title", newResource.title);
      fd.append("course", newResource.course);
      fd.append("year", newResource.year);
      fd.append("subject", newResource.subject);
      fd.append("type", newResource.type);
      fd.append("file", newResource.file);

      const success = await uploadResource(fd);

      if (success) {
        setNewResource({
          title: "",
          course: "",
          year: "",
          subject: "",
          type: "notes",
          file: null,
        });

        const modalEl = document.getElementById("uploadResourceModal");
        try {
          if (window.bootstrap && typeof window.bootstrap.Modal === "function") {
            const m = window.bootstrap.Modal.getInstance(modalEl) || new window.bootstrap.Modal(modalEl);
            m.hide();
          } else {
            const closeBtn = modalEl.querySelector('[data-bs-dismiss="modal"]');
            if (closeBtn) closeBtn.click();
          }
        } catch (err) {
          console.warn("Could not hide modal programmatically:", err);
        }

        // re-fetch list after upload
        try { await fetchResources(); } catch (err) { console.warn("fetchResources failed after upload:", err); }
      } else {
        alert("Upload failed");
      }
    } catch (err) {
      console.error("handleUpload caught:", err);
      alert("Upload failed: " + (err?.message || "unknown error"));
    }
  };

  return (
    <>
      <Navbar />

      <section className="text-center pt-5 mt-4 mb-4">
        <div className="container">
          <h2 className="fw-bold">Academic Resources</h2>
          <p className="text-muted">
            Access and share notes, question papers, and study material with your peers
          </p>
        </div>
      </section>

      <div className="container mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-3">
            <select
              className="form-select"
              name="course"
              value={filters.course}
              onChange={handleFilterChange}
            >
              <option value="">All Courses</option>
              <option value="B.Tech">B.Tech</option>
              <option value="M.Tech">M.Tech</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="MBA">MBA</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              name="year"
              value={filters.year}
              onChange={handleFilterChange}
            >
              <option value="">All Years</option>
              <option value="1st">1st</option>
              <option value="2nd">2nd</option>
              <option value="3rd">3rd</option>
              <option value="4th">4th</option>
            </select>
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Subject"
              name="subject"
              value={filters.subject}
              onChange={handleFilterChange}
            />
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
            >
              <option value="">All Types</option>
              <option value="notes">Notes</option>
              <option value="exam">Exam</option>
            </select>
          </div>

          <div className="col-md-2 text-md-end">
            {appState.user ? (
              <button
                className="btn btn-primary w-100 fw-semibold"
                data-bs-toggle="modal"
                data-bs-target="#uploadResourceModal"
              >
                + Upload
              </button>
            ) : (
              <div className="text-muted small text-center">Login to upload</div>
            )}
          </div>
        </div>
      </div>

      <div className="container pb-5">
        {displayedResources.length > 0 ? (
          <div className="row g-4">
            {displayedResources.map((res) => (
              <div className="col-lg-4 col-md-6 col-12" key={res._id}>
                <div className="card h-100 shadow-sm d-flex flex-column">
                  <div className="card-body d-flex flex-column">
                    <h5 className="fw-bold mb-1">{res.title}</h5>
                    <p className="text-muted mb-1">
                      {res.course} • {res.year}
                    </p>
                    <p className="text-muted mb-1">{res.subject}</p>
                    <span
                      className={`badge ${res.type === "notes" ? "bg-primary" : "bg-warning text-dark"} mb-3`}
                    >
                      {res.type.toUpperCase()}
                    </span>
                    <a
                      href={res.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-success mt-auto"
                    >
                      📥 Download
                    </a>

                    {appState.user && res.uploadedBy?._id === (appState.user._id || appState.user.id) && (
                      <button
                        className="btn btn-sm btn-outline-danger mt-2"
                        onClick={() => {
                          console.log("Deleting resource:", res._id);
                          deleteResource(res._id);
                        }}
                      >
                        🗑 Delete
                      </button>
                    )}
                  </div>
                  <div className="card-footer bg-light text-muted small">
                    Uploaded by {res.uploadedBy?.name || "Unknown"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted fs-5 py-5">No resources found</div>
        )}
      </div>

      {/* ...modal code unchanged... */}
    </>
  );
};

export default Resources;
