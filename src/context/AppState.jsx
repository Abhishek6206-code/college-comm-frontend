import React, { useEffect, useState } from "react";
import axios from "axios";
import AppContext from "./AppContext";
import io from "socket.io-client";

const socket = io("https://college-community-api.onrender.com");

const AppState = ({ children }) => {
  const [appState, setAppState] = useState({
    user: null,
    token: null,
    loading: true,
    clubs: [],
    events: [],
    resources: [],
    groups: [],
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      setAppState((prev) => ({
        ...prev,
        user: JSON.parse(user),
        token,
        loading: false,
      }));
      fetchProfile(token);
    } else {
      setAppState((prev) => ({ ...prev, loading: false }));
    }

    fetchClubs();
    fetchEvents();
    fetchResources();
    fetchGroups();
  }, []);

  const normalizeUser = (data) => {
    return { ...data, _id: data._id || data.id };
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post(
        "https://college-community-api.onrender.com/api/auth/login",
        {
          email,
          password,
        }
      );
      if (res.data.token) {
        const userData = normalizeUser(res.data.user);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(userData));
        setAppState((prev) => ({
          ...prev,
          user: userData,
          token: res.data.token,
        }));
        return true;
      } else {
        alert(res.data.message || "Login failed");
        return false;
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Login failed");
      return false;
    }
  };

  const signup = async (form) => {
    try {
      const res = await axios.post(
        "https://college-community-api.onrender.com/api/auth/signup",
        form
      );
      if (res.data.token) {
        const userData = normalizeUser(res.data.user);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(userData));
        setAppState((prev) => ({
          ...prev,
          user: userData,
          token: res.data.token,
        }));
        return true;
      } else {
        alert(res.data.message || "Signup failed");
        return false;
      }
    } catch (err) {
      console.error("Signup error:", err);
      alert("Signup failed");
      return false;
    }
  };

  const fetchProfile = async (token = appState.token) => {
    if (!token) return;
    try {
      const res = await axios.get(
        "https://college-community-api.onrender.com/api/auth/profile",
        {
          headers: { Auth: token },
        }
      );
      if (res.data && (res.data._id || res.data.id)) {
        const userData = normalizeUser(res.data);
        localStorage.setItem("user", JSON.stringify(userData));
        setAppState((prev) => ({ ...prev, user: userData }));
      }
    } catch (err) {
      console.error("Error fetching profile", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAppState((prev) => ({
      ...prev,
      user: null,
      token: null,
    }));
  };

  const fetchClubs = async () => {
    try {
      const res = await axios.get(
        "https://college-community-api.onrender.com/api/clubs"
      );
      setAppState((prev) => ({ ...prev, clubs: res.data || [] }));
    } catch (err) {
      console.error("Error fetching clubs:", err);
    }
  };

  const requestToJoinClub = async (clubId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/clubs/${clubId}/request`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchClubs();
    } catch (err) {
      console.error("Join club request error:", err);
    }
  };

  const acceptClubRequest = async (clubId, userId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/clubs/${clubId}/accept/${userId}`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchClubs();
      fetchGroups();
    } catch (err) {
      console.error("Accept club request error:", err);
    }
  };

  const leaveClub = async (clubId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/clubs/${clubId}/leave`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchClubs();
      fetchGroups();
    } catch (err) {
      console.error("Leave club error:", err);
    }
  };

  const deleteClub = async (clubId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.delete(
        `https://college-community-api.onrender.com/api/clubs/${clubId}`,
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchClubs();
      fetchGroups();
    } catch (err) {
      console.error("Delete club error:", err);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await axios.get(
        "https://college-community-api.onrender.com/api/events"
      );
      setAppState((prev) => ({ ...prev, events: res.data || [] }));
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  const fetchResources = async (filters = {}) => {
    try {
      const res = await axios.get(
        "https://college-community-api.onrender.com/api/resources",
        {
          params: filters,
        }
      );
      setAppState((prev) => ({ ...prev, resources: res.data || [] }));
    } catch (err) {
      console.error("Error fetching resources:", err);
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await axios.get(
        "https://college-community-api.onrender.com/api/groups"
      );
      setAppState((prev) => ({ ...prev, groups: res.data || [] }));
    } catch (err) {
      console.error("Error fetching groups:", err);
    }
  };

  const createGroup = async (groupData) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        "https://college-community-api.onrender.com/api/groups",
        groupData,
        {
          headers: { Auth: appState.token },
        }
      );
      if (res.data.group) {
        alert("Group created");
        fetchGroups();
        return true;
      } else {
        alert(res.data.message || "Failed to create group");
        return false;
      }
    } catch (err) {
      console.error("Create group error:", err);
      return false;
    }
  };

  const joinGroup = async (groupId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/groups/${groupId}/join`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchGroups();
    } catch (err) {
      console.error("Join group error:", err);
      alert("Failed to join group");
    }
  };

  const leaveGroup = async (groupId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/groups/${groupId}/leave`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchGroups();
    } catch (err) {
      console.error("Leave group error:", err);
      alert("Failed to leave group");
    }
  };

  const acceptRequest = async (groupId, userId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.post(
        `https://college-community-api.onrender.com/api/groups/${groupId}/accept/${userId}`,
        {},
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchGroups();
    } catch (err) {
      console.error("Accept request error:", err);
    }
  };

  const removeMember = async (groupId, userId) => {
    if (!appState.token) return alert("Login first");
    try {
      const res = await axios.delete(
        `https://college-community-api.onrender.com/api/groups/${groupId}/remove/${userId}`,
        { headers: { Auth: appState.token } }
      );
      alert(res.data.message);
      fetchGroups();
    } catch (err) {
      console.error("Remove member error:", err);
    }
  };

  const fetchMessages = async (groupId) => {
    try {
      const res = await axios.get(
        `https://college-community-api.onrender.com/api/groups/${groupId}/messages`,
        {
          headers: { Auth: appState.token },
        }
      );
      return res.data;
    } catch (err) {
      console.error("Fetch messages error:", err);
      return [];
    }
  };

  const sendMessage = async (groupId, content) => {
    try {
      socket.emit("sendMessage", {
        groupId,
        senderId: appState.user._id || appState.user.id,
        content,
      });
      return {
        groupId,
        sender: { name: appState.user.name },
        content,
      };
    } catch (err) {
      console.error("Send message error:", err);
      return null;
    }
  };
const uploadResource = async (formData) => {
  try {
    const url = "https://college-community-api.onrender.com/api/resources/upload";
    const token = appState.token || localStorage.getItem("token") || "";
    console.log("uploadResource: POST", url, "token present?", !!token);

    const res = await axios.post(url, formData, {
      headers: {
        ...(token ? { Auth: token } : {}),
        
      },
    });

    console.log("uploadResource response:", res.status, res.data);
    if (res.status >= 200 && res.status < 300) {
      fetchResources();
      return true;
    }
    return false;
  } catch (err) {
    console.error("uploadResource error:", {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data,
    });
    return false;
  }
};


const deleteResource = async (resourceId) => {
  if (!appState.token) return alert("Login first");

  try {
    const url = `https://college-community-api.onrender.com/api/resources/${resourceId}`;

    const res = await axios.delete(url, {
      headers: { Auth: appState.token }
    });

    if (res.data?.message === "resource deleted successfully") {
      fetchResources();
      return true;
    } else {
      alert(res.data?.message || "Failed to delete resource");
      return false;
    }
  } catch (err) {
    console.error("deleteResource error:", err);
    alert(err.response?.data?.message || "Error deleting resource");
    return false;
  }
};
 const addEvent = async (eventData) => {
    if (!appState.token) return alert("Login first");

    try {
      const url = "https://college-community-api.onrender.com/api/events";
      const formData = new FormData();
      formData.append("title", eventData.title || "");
      formData.append("description", eventData.description || "");
      formData.append("date", eventData.date || "");
      formData.append("clubId", eventData.clubId || "");
      formData.append("place", eventData.place || "");
      formData.append("contactInfo", eventData.contactInfo || "");
      if (eventData.image) formData.append("image", eventData.image);

      console.log("addEvent: POST", url, "token present?", !!appState.token);
      const res = await axios.post(url, formData, {
        headers: {
          ...(appState.token ? { Auth: appState.token } : {}),
          // Do NOT set Content-Type here; let axios/multipart set boundary
        },
      });

      console.log("addEvent response:", res.status, res.data);
      if (res.status >= 200 && res.status < 300) {
        await fetchEvents();
        return true;
      }
      alert(res.data?.message || "Failed to add event");
      return false;
    } catch (err) {
      console.error("addEvent error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      alert(err.response?.data?.message || "Error adding event");
      return false;
    }
  };

  const getEventById = async (eventId) => {
    try {
      const url = `https://college-community-api.onrender.com/api/events/${eventId}`;
      console.log("getEventById: GET", url);
      const res = await axios.get(url);
      console.log("getEventById response:", res.status, res.data);
      if (res.status >= 200 && res.status < 300) {
        return res.data;
      }
      return null;
    } catch (err) {
      console.error("getEventById error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      return null;
    }
  };

  const updateEvent = async (eventId, eventData) => {
    if (!appState.token) return alert("Login first");

    try {
      const url = `https://college-community-api.onrender.com/api/events/${eventId}`;
      const formData = new FormData();
      if (eventData.title !== undefined) formData.append("title", eventData.title);
      if (eventData.description !== undefined) formData.append("description", eventData.description);
      if (eventData.date !== undefined) formData.append("date", eventData.date);
      if (eventData.place !== undefined) formData.append("place", eventData.place);
      if (eventData.contactInfo !== undefined) formData.append("contactInfo", eventData.contactInfo);
      if (eventData.image) formData.append("image", eventData.image);

      console.log("updateEvent: PUT", url, "token present?", !!appState.token);
      const res = await axios.put(url, formData, {
        headers: {
          ...(appState.token ? { Auth: appState.token } : {}),
          // don't set Content-Type
        },
      });

      console.log("updateEvent response:", res.status, res.data);
      if (res.status >= 200 && res.status < 300) {
        await fetchEvents();
        return true;
      }
      alert(res.data?.message || "Failed to update event");
      return false;
    } catch (err) {
      console.error("updateEvent error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      alert(err.response?.data?.message || "Error updating event");
      return false;
    }
  };

  const deleteEvent = async (eventId) => {
    if (!appState.token) return alert("Login first");

    try {
      const url = `https://college-community-api.onrender.com/api/events/${eventId}`;
      console.log("deleteEvent: DELETE", url, "token present?", !!appState.token);
      const res = await axios.delete(url, {
        headers: { ...(appState.token ? { Auth: appState.token } : {}) },
      });

      console.log("deleteEvent response:", res.status, res.data);
      if (res.status >= 200 && res.status < 300) {
        await fetchEvents();
        return true;
      }
      alert(res.data?.message || "Failed to delete event");
      return false;
    } catch (err) {
      console.error("deleteEvent error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      alert(err.response?.data?.message || "Error deleting event");
      return false;
    }
  };




  return (
    <AppContext.Provider
      value={{
        appState,
        login,
        signup,
        logout,
        fetchProfile,
        fetchClubs,
        requestToJoinClub,
        acceptClubRequest,
        leaveClub,
        deleteClub,
        fetchEvents,
        fetchResources,
        fetchGroups,
        createGroup,
        joinGroup,
        leaveGroup,
        acceptRequest,
        removeMember,
        fetchMessages,
        sendMessage,
        uploadResource,
        deleteResource,
        addEvent,
        getEventById,
        updateEvent,
        deleteEvent
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppState;
