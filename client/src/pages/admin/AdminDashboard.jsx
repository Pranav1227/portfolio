import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import {
  getProfile, updateProfile,
  getExperiences, createExperience, updateExperience, deleteExperience, reorderExperiences,
  getProjects, createProject, updateProject, deleteProject, reorderProjects,
  getSkills, createSkill, updateSkill, deleteSkill, reorderSkills,
  getCertifications, createCertification, updateCertification, deleteCertification, reorderCertifications,
  getSocials, createSocial, updateSocial, deleteSocial, reorderSocials,
  getActiveResume, getAllResumes, setResume,
  getSettings, updateSettings as updateSettingsApi,
  getMessages, toggleMessageRead, deleteMessage,
  getAdminCommands, createCustomCommand, updateCustomCommand, deleteCustomCommand,
  uploadFile
} from '../../services/api';
import { resolveResumeUrl } from '../../utils/resumeHelper';
import { optimizeImageUrl } from '../../utils/imageHelper';

import {
  User, Briefcase, FolderGit2, Sparkles, Award, Share2, FileText,
  Settings, Mail, Lock, ExternalLink, LogOut, Plus, Trash2, Edit3,
  ArrowUp, ArrowDown, Eye, EyeOff, Upload, Check, X, Menu, Loader2, Save, Terminal, Calendar
} from 'lucide-react';

export default function AdminDashboard() {
  const { admin, logout, updatePassword } = useAuth();
  const { updateLocalSettings } = useSettings();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Data states
  const [profile, setProfile] = useState({});
  const [experiences, setExperiences] = useState([]);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [socials, setSocials] = useState([]);
  const [resume, setResumeState] = useState({});
  const [settings, setSettingsState] = useState({});
  const [messages, setMessages] = useState([]);
  const [commands, setCommands] = useState([]);

  // Modals & confirmation dialogs
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false });
  const [editingItem, setEditingItem] = useState(null);
  const [modalType, setModalType] = useState(null);

  // Change password form state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [certSortOrder, setCertSortOrder] = useState('desc');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, eRes, prRes, sRes, cRes, soRes, rRes, setRes, mRes, cmdRes] = await Promise.allSettled([
        getProfile(),
        getExperiences(),
        getProjects(),
        getSkills(),
        getCertifications(),
        getSocials(),
        getActiveResume(),
        getSettings(),
        getMessages(),
        getAdminCommands(),
      ]);

      if (pRes.status === 'fulfilled' && pRes.value.data?.data) setProfile(pRes.value.data.data);
      if (eRes.status === 'fulfilled' && eRes.value.data?.data) setExperiences(eRes.value.data.data);
      if (prRes.status === 'fulfilled' && prRes.value.data?.data) setProjects(prRes.value.data.data);
      if (sRes.status === 'fulfilled' && sRes.value.data?.data) setSkills(sRes.value.data.data);
      if (cRes.status === 'fulfilled' && cRes.value.data?.data) setCertifications(cRes.value.data.data);
      if (soRes.status === 'fulfilled' && soRes.value.data?.data) setSocials(soRes.value.data.data);
      if (rRes.status === 'fulfilled' && rRes.value.data?.data) setResumeState(rRes.value.data.data);
      if (setRes.status === 'fulfilled' && setRes.value.data?.data) {
        setSettingsState(setRes.value.data.data);
        updateLocalSettings(setRes.value.data.data);
      }
      if (mRes.status === 'fulfilled' && mRes.value.data?.data) setMessages(mRes.value.data.data);
      if (cmdRes.status === 'fulfilled' && cmdRes.value.data?.data) setCommands(cmdRes.value.data.data);
    } catch (err) {
      addToast('Error refreshing panel data: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    addToast('Signed out from admin session.', 'info');
    navigate('/admin/login');
  };

  const moveItem = async (list, setList, apiReorder, index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const updated = [...list];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const payload = updated.map((item, idx) => ({ id: item._id, order: idx }));
    setList(updated);

    try {
      await apiReorder(payload);
      addToast('Order updated successfully.');
    } catch (err) {
      addToast('Failed to save order.', 'error');
      loadAllData();
    }
  };

  const handleSortCertifications = async (order) => {
    setCertSortOrder(order);
    const sorted = [...certifications].sort((a, b) => {
      const yearA = parseInt((a.issueYear || a.issueDate || '0').match(/\d{4}/)?.[0] || '0', 10);
      const yearB = parseInt((b.issueYear || b.issueDate || '0').match(/\d{4}/)?.[0] || '0', 10);
      if (yearA !== yearB) {
        return order === 'desc' ? yearB - yearA : yearA - yearB;
      }
      return order === 'desc'
        ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        : new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });

    setCertifications(sorted);

    try {
      const payload = sorted.map((item, idx) => ({ id: item._id, order: idx }));
      await reorderCertifications(payload);
      addToast(`Certifications sorted: ${order === 'desc' ? 'Latest Year First (Descending)' : 'Oldest Year First (Ascending)'}`);
    } catch (err) {
      console.error('Failed to sync cert order:', err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(profile);
      setProfile(res.data.data);
      addToast('Profile records updated successfully.');
    } catch (err) {
      addToast('Failed to update profile: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSettingsApi(settings);
      setSettingsState(res.data.data);
      updateLocalSettings(res.data.data);
      addToast('System settings and accent tokens updated.');
    } catch (err) {
      addToast('Failed to update settings: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return addToast('New passwords do not match.', 'error');
    }
    if (pwForm.newPassword.length < 8) {
      return addToast('Password must be at least 8 characters long.', 'error');
    }
    setSaving(true);
    try {
      await updatePassword(pwForm.currentPassword, pwForm.newPassword);
      addToast('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Password update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file, onUploaded, folder = 'general') => {
    setSaving(true);
    try {
      const res = await uploadFile(file, folder);
      if (res.data?.success && res.data.data?.url) {
        onUploaded(res.data.data.url);
        addToast('Asset uploaded successfully.');
      }
    } catch (err) {
      addToast('Upload failed: ' + (err.response?.data?.message || err.message), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleCommandVisibility = async (cmd) => {
    try {
      const res = await updateCustomCommand(cmd._id, { isVisible: !cmd.isVisible });
      setCommands(commands.map(c => c._id === cmd._id ? res.data.data : c));
      addToast(`Command '${cmd.name}' is now ${!cmd.isVisible ? 'active' : 'hidden'}.`);
    } catch (err) {
      addToast('Failed to update command visibility: ' + err.message, 'error');
    }
  };

  const navTabs = [
    { id: 'profile', label: 'Profile & Hero', icon: User },
    { id: 'experiences', label: 'Experience', count: experiences.length, icon: Briefcase },
    { id: 'projects', label: 'Projects', count: projects.length, icon: FolderGit2 },
    { id: 'skills', label: 'Skills', count: skills.length, icon: Sparkles },
    { id: 'certifications', label: 'Certifications', count: certifications.length, icon: Award },
    { id: 'socials', label: 'Social Links', count: socials.length, icon: Share2 },
    { id: 'resume', label: 'Resume Management', icon: FileText },
    { id: 'commands', label: 'Terminal Commands', count: commands.length, icon: Terminal },
    { id: 'settings', label: 'Site Settings', icon: Settings },
    { id: 'messages', label: 'Inquiries Inbox', count: messages.filter(m => !m.isRead).length, icon: Mail },
    { id: 'security', label: 'Security & Auth', icon: Lock },
  ];

  return (
    <>
      <Helmet>
        <title>Admin Dashboard — Pranav Bandagle CMS</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-bg text-text flex flex-col lg:flex-row">
        {/* Mobile Header */}
        <div className="lg:hidden p-4 border-b border-border bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-serif text-xl font-bold">Pranav CMS</span>
            <span className="mono-label text-accent">// CONTROL</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-border rounded-lg bg-surface text-text"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation - Fixed permanently on desktop */}
        <aside
          className={`fixed top-0 left-0 bottom-0 h-screen z-40 w-72 bg-surface border-r border-border flex flex-col justify-between transition-transform duration-300 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-6 overflow-y-auto">
            <div className="pb-6 border-b border-border/70">
              <span className="mono-label text-accent font-bold">SYSTEM CONTROL</span>
              <h2 className="font-serif text-2xl text-text mt-1 font-bold">Pranav Bandagle</h2>
              <div className="mt-3 flex items-center justify-between">
                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted hover:text-accent transition-colors font-medium"
                >
                  <span>Live Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-accent/15 border border-accent/40 text-accent font-bold">
                  Active
                </span>
              </div>
            </div>

            <nav className="mt-6 space-y-1">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-mono tracking-wider transition-colors text-left ${
                      isActive
                        ? 'bg-accent text-white font-bold shadow-sm'
                        : 'text-muted hover:text-text hover:bg-surface-subtle'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </div>
                    {tab.count !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-surface-subtle border border-border text-muted'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-border bg-surface-subtle flex items-center justify-between">
            <div className="overflow-hidden pr-2">
              <div className="font-mono text-xs text-text font-bold truncate">{admin?.username || 'admin'}</div>
              <div className="font-mono text-[10px] text-muted truncate">{admin?.email}</div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 border border-border rounded-lg hover:border-red-500 hover:text-red-500 text-muted transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main Panel Content Area */}
        <main className="flex-1 lg:ml-72 p-5 sm:p-8 lg:p-12 overflow-x-hidden min-h-screen max-w-6xl">
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="flex items-center gap-3 font-mono text-xs text-muted">
                <Loader2 className="w-5 h-5 animate-spin text-accent" />
                <span>Synchronizing database state...</span>
              </div>
            </div>
          ) : (
            <div>
              {/* TAB 1: Profile & Hero */}
              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex justify-between items-center">
                    <div>
                      <span className="mono-label text-accent font-bold">01 // PROFILE &amp; IDENTITY</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Profile &amp; Hero Details</h1>
                    </div>
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-2 shadow-sm"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>Save Changes</span>
                    </button>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">FULL NAME</label>
                        <input
                          type="text"
                          value={profile.name || ''}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">ENGINEERING ROLE / TITLE</label>
                        <input
                          type="text"
                          value={profile.role || ''}
                          onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="mono-label block text-text font-semibold">HERO TAGLINE</label>
                      <textarea
                        rows={2}
                        value={profile.tagline || ''}
                        onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="mono-label block text-text font-semibold">ARCHITECTURAL INTRO / MANIFESTO</label>
                      <textarea
                        rows={4}
                        value={profile.intro || ''}
                        onChange={(e) => setProfile({ ...profile, intro: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">AVAILABILITY BADGE</label>
                        <input
                          type="text"
                          value={profile.availabilityStatus || ''}
                          onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">LOCATION</label>
                        <input
                          type="text"
                          value={profile.location || ''}
                          onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">EMAIL</label>
                        <input
                          type="email"
                          value={profile.email || ''}
                          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">PHONE NUMBER</label>
                        <input
                          type="text"
                          value={profile.phone || ''}
                          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text font-semibold">PROFILE IMAGE URL (OR UPLOAD)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={profile.profileImage || ''}
                            onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
                            className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                          />
                          <label className="px-3.5 py-2.5 border border-border bg-surface-subtle hover:border-accent text-accent rounded-lg font-mono text-xs uppercase cursor-pointer flex items-center gap-1.5 shadow-sm font-semibold">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleFileUpload(e.target.files[0], (url) => setProfile({ ...profile, profileImage: url }), 'profile');
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: Experiences */}
              {activeTab === 'experiences' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex justify-between items-center">
                    <div>
                      <span className="mono-label text-accent font-bold">02 // TIMELINE</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Experience Records</h1>
                    </div>
                    <button
                      onClick={() => {
                        setEditingItem({
                          company: '',
                          role: '',
                          type: 'Full-time',
                          startDate: '',
                          endDate: 'Present',
                          isCurrent: false,
                          description: '',
                          techTags: ['React', 'Node.js'],
                          isVisible: true,
                        });
                        setModalType('experience');
                      }}
                      className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Experience</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {experiences.map((exp, idx) => (
                      <div
                        key={exp._id || idx}
                        className="p-5 border border-border bg-surface rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif text-xl text-text font-bold">{exp.role}</h3>
                            <span className="text-muted font-mono text-xs">@ {exp.company}</span>
                            {exp.isCurrent && (
                              <span className="px-2 py-0.5 text-[10px] uppercase font-mono bg-accent/15 border border-accent/40 text-accent rounded font-bold">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-muted text-xs font-mono">
                            {exp.startDate} &mdash; {exp.endDate} &bull; {exp.type}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => moveItem(experiences, setExperiences, reorderExperiences, idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveItem(experiences, setExperiences, reorderExperiences, idx, 1)}
                            disabled={idx === experiences.length - 1}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              const updated = await updateExperience(exp._id, { isVisible: !exp.isVisible });
                              setExperiences(experiences.map(e => e._id === exp._id ? updated.data.data : e));
                              addToast(`Visibility set to ${!exp.isVisible}`);
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text"
                            title="Toggle Visibility"
                          >
                            {exp.isVisible ? <Eye className="w-4 h-4 text-accent" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingItem(exp);
                              setModalType('experience');
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: `Delete "${exp.role} @ ${exp.company}"?`,
                                onConfirm: async () => {
                                  await deleteExperience(exp._id);
                                  setExperiences(experiences.filter(e => e._id !== exp._id));
                                  addToast('Experience deleted.');
                                  setConfirmDialog({ isOpen: false });
                                },
                              });
                            }}
                            className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: Projects */}
              {activeTab === 'projects' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex justify-between items-center">
                    <div>
                      <span className="mono-label text-accent font-bold">03 // ARCHIVE</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Project Portfolio</h1>
                    </div>
                    <button
                      onClick={() => {
                        setEditingItem({
                          title: '',
                          slug: '',
                          company: 'Mytek Innovations',
                          role: 'Full Stack Developer',
                          shortDescription: '',
                          longDescription: '',
                          bulletPoints: [''],
                          techTags: ['React', 'Node.js', 'MongoDB'],
                          images: [{ url: '', caption: '' }],
                          liveLink: '',
                          githubLink: '',
                          featured: true,
                          isVisible: true,
                        });
                        setModalType('project');
                      }}
                      className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Project</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {projects.map((proj, idx) => (
                      <div
                        key={proj._id || idx}
                        className="p-5 border border-border bg-surface rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="flex items-center gap-4">
                          {proj.images?.[0]?.url && (
                            <img
                              src={optimizeImageUrl(proj.images[0].url, { width: 300 })}
                              alt={proj.title}
                              loading="lazy"
                              decoding="async"
                              className="w-16 h-12 object-cover rounded-md border border-border hidden sm:block"
                            />
                          )}
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-serif text-xl text-text font-bold">{proj.title}</h3>
                              <span className="text-muted font-mono text-xs">({proj.company})</span>
                              {proj.featured && (
                                <span className="px-2 py-0.5 text-[10px] uppercase font-mono bg-accent/15 border border-accent/40 text-accent rounded font-bold">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-muted text-xs font-mono truncate max-w-md">
                              {proj.shortDescription}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => moveItem(projects, setProjects, reorderProjects, idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveItem(projects, setProjects, reorderProjects, idx, 1)}
                            disabled={idx === projects.length - 1}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              const updated = await updateProject(proj._id, { isVisible: !proj.isVisible });
                              setProjects(projects.map(p => p._id === proj._id ? updated.data.data : p));
                              addToast(`Visibility set to ${!proj.isVisible}`);
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text"
                            title="Toggle Visibility"
                          >
                            {proj.isVisible ? <Eye className="w-4 h-4 text-accent" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingItem(proj);
                              setModalType('project');
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: `Delete "${proj.title}"?`,
                                onConfirm: async () => {
                                  await deleteProject(proj._id);
                                  setProjects(projects.filter(p => p._id !== proj._id));
                                  addToast('Project deleted.');
                                  setConfirmDialog({ isOpen: false });
                                },
                              });
                            }}
                            className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: Skills */}
              {activeTab === 'skills' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex justify-between items-center">
                    <div>
                      <span className="mono-label text-accent font-bold">04 // COMPETENCIES</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Skill Domains</h1>
                    </div>
                    <button
                      onClick={() => {
                        setEditingItem({
                          category: '',
                          items: [{ name: '', level: 'Advanced' }],
                          isVisible: true,
                        });
                        setModalType('skill');
                      }}
                      className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Category</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {skills.map((skillGroup, idx) => (
                      <div
                        key={skillGroup._id || idx}
                        className="p-5 border border-border bg-surface rounded-xl space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-border/50">
                          <h3 className="font-serif text-xl text-text font-bold">{skillGroup.category}</h3>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingItem(skillGroup);
                                setModalType('skill');
                              }}
                              className="p-1 border border-border rounded-md text-muted hover:text-text"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setConfirmDialog({
                                  isOpen: true,
                                  title: `Delete Category "${skillGroup.category}"?`,
                                  onConfirm: async () => {
                                    await deleteSkill(skillGroup._id);
                                    setSkills(skills.filter(s => s._id !== skillGroup._id));
                                    addToast('Skill category deleted.');
                                    setConfirmDialog({ isOpen: false });
                                  },
                                });
                              }}
                              className="p-1 border border-border rounded-md text-red-500 hover:border-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {skillGroup.items?.map((item, iIdx) => (
                            <span
                              key={iIdx}
                              className="px-2.5 py-1 text-xs font-mono border border-border bg-surface-subtle text-text rounded-md"
                            >
                              {item.name} <span className="text-muted">({item.level})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: Certifications */}
              {activeTab === 'certifications' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="mono-label text-accent font-bold">05 // CREDENTIALS</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Certifications</h1>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {/* Sort by Year Toolbar */}
                      <div className="flex items-center bg-surface border border-border rounded-lg p-1 text-xs font-mono shadow-sm">
                        <span className="px-2 text-muted uppercase text-[10px] font-semibold">Sort by Year:</span>
                        <button
                          type="button"
                          onClick={() => handleSortCertifications('desc')}
                          className={`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${
                            certSortOrder === 'desc'
                              ? 'bg-accent text-white font-bold shadow-sm'
                              : 'text-text hover:text-accent'
                          }`}
                          title="Latest Year First (Descending)"
                        >
                          <ArrowDown className="w-3 h-3" />
                          <span>Latest First</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSortCertifications('asc')}
                          className={`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${
                            certSortOrder === 'asc'
                              ? 'bg-accent text-white font-bold shadow-sm'
                              : 'text-text hover:text-accent'
                          }`}
                          title="Oldest Year First (Ascending)"
                        >
                          <ArrowUp className="w-3 h-3" />
                          <span>Oldest First</span>
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          setEditingItem({
                            title: '',
                            issuer: '',
                            issueYear: new Date().getFullYear().toString(),
                            issueDate: new Date().getFullYear().toString(),
                            description: '',
                            certificateImage: '',
                            certificateUrl: '',
                            isVisible: true,
                            order: 0,
                          });
                          setModalType('certification');
                        }}
                        className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Certificate</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {certifications.map((cert, idx) => (
                      <div
                        key={cert._id || idx}
                        className="p-4 sm:p-5 border border-border bg-surface rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {cert.certificateImage && (
                            <div className="w-16 h-12 rounded-lg border border-border overflow-hidden bg-surface-subtle shrink-0 flex items-center justify-center p-0.5">
                              <img
                                src={optimizeImageUrl(cert.certificateImage, { width: 300 })}
                                alt={cert.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain"
                              />
                            </div>
                          )}
                          <div className="space-y-1 min-w-0">
                            <h3 className="font-serif text-lg sm:text-xl text-text font-bold truncate">{cert.title}</h3>
                            <div className="flex items-center gap-2 text-muted text-xs font-mono flex-wrap">
                              <span className="text-text font-medium">{cert.issuer}</span>
                              {(cert.issueYear || cert.issueDate) && (
                                <>
                                  <span>&bull;</span>
                                  <span className="px-2 py-0.5 rounded bg-accent/10 border border-accent/30 text-accent font-bold">
                                    Year: {cert.issueYear || cert.issueDate}
                                  </span>
                                </>
                              )}
                              <span>&bull;</span>
                              <span className="text-muted">Order: #{idx + 1}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                          <button
                            type="button"
                            onClick={() => moveItem(certifications, setCertifications, reorderCertifications, idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(certifications, setCertifications, reorderCertifications, idx, 1)}
                            disabled={idx === certifications.length - 1}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingItem(cert);
                              setModalType('certification');
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: `Delete "${cert.title}"?`,
                                onConfirm: async () => {
                                  await deleteCertification(cert._id);
                                  setCertifications(certifications.filter(c => c._id !== cert._id));
                                  addToast('Certification deleted.');
                                  setConfirmDialog({ isOpen: false });
                                },
                              });
                            }}
                            className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: Social Links */}
              {activeTab === 'socials' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex justify-between items-center">
                    <div>
                      <span className="mono-label text-accent font-bold">06 // COORDINATES</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Social Channels</h1>
                    </div>
                    <button
                      onClick={() => {
                        setEditingItem({
                          platform: '',
                          url: '',
                          isVisible: true,
                        });
                        setModalType('social');
                      }}
                      className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Channel</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {socials.map((soc, idx) => (
                      <div
                        key={soc._id || idx}
                        className="p-4 border border-border bg-surface rounded-xl flex items-center justify-between shadow-sm"
                      >
                        <div>
                          <div className="font-serif text-lg text-text font-bold">{soc.platform}</div>
                          <a
                            href={soc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-accent hover:underline truncate max-w-sm block"
                          >
                            {soc.url}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingItem(soc);
                              setModalType('social');
                            }}
                            className="p-1.5 border border-border rounded-lg text-muted hover:text-text"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: `Remove ${soc.platform}?`,
                                onConfirm: async () => {
                                  await deleteSocial(soc._id);
                                  setSocials(socials.filter(s => s._id !== soc._id));
                                  addToast('Social link deleted.');
                                  setConfirmDialog({ isOpen: false });
                                },
                              });
                            }}
                            className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: Resume Management */}
              {activeTab === 'resume' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border">
                    <span className="mono-label text-accent font-bold">07 // ASSET HOSTING</span>
                    <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Resume Management</h1>
                    <p className="text-muted text-sm mt-1">
                      The public &ldquo;Resume&rdquo; download button always points directly to this active PDF document.
                    </p>
                  </div>

                  <div className="p-6 sm:p-8 border border-border bg-surface rounded-2xl space-y-6 max-w-3xl shadow-sm">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="mono-label text-accent font-bold">ACTIVE RESUME FILE</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 uppercase font-semibold">
                          Live on Portfolio
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 rounded-xl border border-border bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <div className="p-2.5 rounded-lg bg-surface border border-border text-accent shrink-0 mt-0.5 shadow-2xs">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-serif text-lg sm:text-xl text-text font-bold truncate">
                              {resume.title || 'Pranav Bandagle - Resume'}
                            </h3>
                            <p className="font-mono text-xs text-muted mt-1 truncate" title={resume.fileUrl || 'No file uploaded'}>
                              {resume.fileUrl || 'No active file'}
                            </p>
                          </div>
                        </div>

                        {resume.fileUrl && (
                          <a
                            href={resolveResumeUrl(resume.fileUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-accent bg-accent/10 hover:bg-accent text-accent hover:text-white rounded-lg font-mono text-xs uppercase font-semibold transition-all shadow-sm cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View PDF</span>
                            <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border space-y-4">
                      <span className="mono-label block text-accent font-bold">// REPLACE RESUME (UPLOAD NEW PDF)</span>
                      <label className="border-2 border-dashed border-border hover:border-accent p-8 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-surface-subtle group">
                        <div className="p-3 rounded-xl bg-surface border border-border group-hover:border-accent text-accent transition-colors mb-3 shadow-2xs">
                          <Upload className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        </div>
                        <span className="font-mono text-xs uppercase tracking-wider text-text font-semibold">Select or Drag PDF File</span>
                        <span className="text-[11px] font-mono text-muted mt-1">Max 10MB &bull; Cloudinary Raw Storage &bull; PDF Format Only</span>
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          onChange={async (e) => {
                            if (e.target.files?.[0]) {
                              const file = e.target.files[0];
                              await handleFileUpload(file, async (url) => {
                                const newResume = await setResume({
                                  title: `Pranav Bandagle - Resume (${new Date().toLocaleDateString()})`,
                                  fileUrl: url,
                                  fileName: file.name,
                                  version: `${new Date().getFullYear()}.${new Date().getMonth() + 1}`,
                                });
                                setResumeState(newResume.data.data);
                                addToast('Resume upgraded to latest version!');
                              }, 'resumes');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: Site Settings & Dynamic Theme Colors */}
              {activeTab === 'settings' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="mono-label text-accent font-bold">08 // DESIGN TOKENS & SYSTEM CONFIG</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Site &amp; Dynamic Theme Colors</h1>
                      <p className="text-muted text-xs sm:text-sm font-sans mt-1">
                        Control background, text, card surface, border, and accent colors dynamically across the entire portfolio.
                      </p>
                    </div>
                    <button
                      onClick={handleSaveSettings}
                      disabled={saving}
                      className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-2 shadow-sm shrink-0"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>Save &amp; Apply Colors</span>
                    </button>
                  </div>

                  {/* Preset Quick-Apply Palettes */}
                  <div className="border border-border bg-surface p-5 rounded-xl space-y-3">
                    <span className="mono-label text-xs text-accent font-bold block">ONE-CLICK THEME PALETTES</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        {
                          name: 'Editorial Linen (Default)',
                          bg: '#F6F4EF',
                          text: '#16181B',
                          surface: '#FFFFFF',
                          border: '#E3DFD6',
                          accent: '#8A6A3B'
                        },
                        {
                          name: 'Clean Slate Studio',
                          bg: '#F8F9FA',
                          text: '#111827',
                          surface: '#FFFFFF',
                          border: '#E5E7EB',
                          accent: '#2563EB'
                        },
                        {
                          name: 'Warm Antique Paper',
                          bg: '#F5EFE6',
                          text: '#1F1B16',
                          surface: '#FCFBF9',
                          border: '#DED5C7',
                          accent: '#966028'
                        },
                        {
                          name: 'Olive Nordic Minimal',
                          bg: '#F3F4F1',
                          text: '#1A1E1A',
                          surface: '#FFFFFF',
                          border: '#D8DDD6',
                          accent: '#4C6B4B'
                        }
                      ].map((pal, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={async () => {
                            const updated = {
                              ...settings,
                              bgColor: pal.bg,
                              textColor: pal.text,
                              surfaceColor: pal.surface,
                              borderColor: pal.border,
                              accentColor: pal.accent
                            };
                            setSettingsState(updated);
                            updateLocalSettings(updated);
                            try {
                              const res = await updateSettingsApi(updated);
                              if (res.data?.data) {
                                setSettingsState(res.data.data);
                                updateLocalSettings(res.data.data);
                              }
                              addToast(`One-click theme applied & saved: ${pal.name}`);
                            } catch (err) {
                              addToast(`Theme preview applied. Click "Save & Apply Colors" to persist.`, 'warning');
                            }
                          }}
                          className="p-3 border border-border rounded-lg text-left hover:border-accent transition-colors bg-surface-subtle group cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 mb-2">
                            <span className="w-3.5 h-3.5 rounded-full border border-border" style={{ backgroundColor: pal.bg }} title="Background" />
                            <span className="w-3.5 h-3.5 rounded-full border border-border" style={{ backgroundColor: pal.surface }} title="Surface" />
                            <span className="w-3.5 h-3.5 rounded-full border border-border" style={{ backgroundColor: pal.text }} title="Text" />
                            <span className="w-3.5 h-3.5 rounded-full border border-border" style={{ backgroundColor: pal.accent }} title="Accent" />
                          </div>
                          <span className="font-mono text-xs text-text group-hover:text-accent font-semibold block truncate">
                            {pal.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleSaveSettings} className="space-y-8 max-w-4xl">
                    {/* Dynamic Colors Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Background Color */}
                      <div className="p-4 border border-border rounded-xl bg-surface space-y-3 shadow-sm">
                        <label className="mono-label block text-text text-xs font-bold">1. BACKGROUND COLOR (--color-bg)</label>
                        <p className="text-muted text-xs">Primary canvas background of the website.</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={settings.bgColor || '#F6F4EF'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, bgColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
                          />
                          <input
                            type="text"
                            value={settings.bgColor || '#F6F4EF'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, bgColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-32 px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Text Color */}
                      <div className="p-4 border border-border rounded-xl bg-surface space-y-3 shadow-sm">
                        <label className="mono-label block text-text text-xs font-bold">2. PRIMARY TEXT COLOR (--color-text)</label>
                        <p className="text-muted text-xs">Headings, titles, body typography, and monograms.</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={settings.textColor || '#16181B'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, textColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
                          />
                          <input
                            type="text"
                            value={settings.textColor || '#16181B'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, textColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-32 px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Surface / Card Color */}
                      <div className="p-4 border border-border rounded-xl bg-surface space-y-3 shadow-sm">
                        <label className="mono-label block text-text text-xs font-bold">3. SURFACE / CARD COLOR (--color-surface)</label>
                        <p className="text-muted text-xs">Cards, dialogs, forms, modals, and container panels.</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={settings.surfaceColor || '#FFFFFF'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, surfaceColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
                          />
                          <input
                            type="text"
                            value={settings.surfaceColor || '#FFFFFF'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, surfaceColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-32 px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Border Color */}
                      <div className="p-4 border border-border rounded-xl bg-surface space-y-3 shadow-sm">
                        <label className="mono-label block text-text text-xs font-bold">4. BORDER COLOR (--color-border)</label>
                        <p className="text-muted text-xs">Section dividers, 1px card outlines, and UI frame borders.</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={settings.borderColor || '#E3DFD6'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, borderColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
                          />
                          <input
                            type="text"
                            value={settings.borderColor || '#E3DFD6'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, borderColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-32 px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Accent Color */}
                      <div className="p-4 border border-border rounded-xl bg-surface space-y-3 shadow-sm md:col-span-2">
                        <label className="mono-label block text-text text-xs font-bold">5. ACCENT HIGHLIGHT COLOR (--color-accent)</label>
                        <p className="text-muted text-xs">Buttons, active tags, italics, hover indicators, and glow marks.</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={settings.accentColor || '#8A6A3B'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, accentColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
                          />
                          <input
                            type="text"
                            value={settings.accentColor || '#8A6A3B'}
                            onChange={(e) => {
                              const val = e.target.value;
                              const updated = { ...settings, accentColor: val };
                              setSettingsState(updated);
                              updateLocalSettings(updated);
                            }}
                            className="w-32 px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SEO & Text Settings */}
                    <div className="space-y-4 pt-4 border-t border-border">
                      <span className="mono-label text-xs text-accent font-bold block">SEO &amp; METADATA CONFIGURATION</span>

                      <div className="space-y-2">
                        <label className="mono-label block text-text text-xs font-semibold">GLOBAL SEO TITLE</label>
                        <input
                          type="text"
                          value={settings.siteTitle || ''}
                          onChange={(e) => setSettingsState({ ...settings, siteTitle: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text text-xs font-semibold">SEO META DESCRIPTION</label>
                        <textarea
                          rows={3}
                          value={settings.seoDescription || ''}
                          onChange={(e) => setSettingsState({ ...settings, seoDescription: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="mono-label block text-text text-xs font-semibold">COLOPHON / FOOTER SUMMARY</label>
                        <input
                          type="text"
                          value={settings.footerText || ''}
                          onChange={(e) => setSettingsState({ ...settings, footerText: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-sans"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 9: Messages Inbox */}
              {activeTab === 'messages' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border">
                    <span className="mono-label text-accent font-bold">09 // TRANSMISSIONS</span>
                    <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Inquiries Inbox</h1>
                  </div>

                  {messages.length === 0 ? (
                    <div className="p-12 border border-border rounded-xl text-center text-muted font-mono text-xs bg-surface shadow-sm">
                      No contact dispatches recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div
                          key={msg._id}
                          className={`p-6 border rounded-xl transition-colors shadow-sm ${
                            msg.isRead ? 'border-border bg-surface' : 'border-accent bg-accent/5'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border/50">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-serif text-xl text-text font-bold">{msg.name}</h3>
                                {!msg.isRead && (
                                  <span className="px-2 py-0.5 text-[10px] uppercase font-mono bg-accent text-white font-bold rounded">
                                    New
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-mono text-muted">
                                <a href={`mailto:${msg.email}`} className="text-accent hover:underline font-medium">
                                  {msg.email}
                                </a> &bull; Subject: {msg.subject}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="font-mono text-[11px] text-muted">
                                {new Date(msg.createdAt).toLocaleDateString()}
                              </span>
                              <button
                                onClick={async () => {
                                  const res = await toggleMessageRead(msg._id);
                                  setMessages(messages.map(m => m._id === msg._id ? res.data.data : m));
                                  addToast(msg.isRead ? 'Marked unread' : 'Marked read');
                                }}
                                className="px-2.5 py-1 text-xs font-mono border border-border rounded-lg hover:border-accent text-text bg-surface"
                              >
                                {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                              </button>
                              <button
                                onClick={() => {
                                  setConfirmDialog({
                                    isOpen: true,
                                    title: 'Delete Message?',
                                    onConfirm: async () => {
                                      await deleteMessage(msg._id);
                                      setMessages(messages.filter(m => m._id !== msg._id));
                                      addToast('Message deleted.');
                                      setConfirmDialog({ isOpen: false });
                                    },
                                  });
                                }}
                                className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <p className="text-sm font-sans text-text mt-4 leading-relaxed whitespace-pre-wrap">
                            {msg.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Terminal Commands & Aliases */}
              {activeTab === 'commands' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <span className="mono-label text-accent font-bold">08 // CLI TERMINAL ENGINE</span>
                      <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Terminal Commands &amp; Aliases</h1>
                      <p className="text-xs text-muted font-mono mt-1">
                        Configure custom console commands, shorthand aliases, descriptions, and dynamic typewriter outputs for visitors.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingItem({
                          name: '',
                          alias: '',
                          description: '',
                          output: '',
                          category: 'custom',
                          isVisible: true,
                        });
                        setModalType('command');
                      }}
                      className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg flex items-center gap-2 shadow-sm shrink-0 self-start sm:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Command</span>
                    </button>
                  </div>

                  {commands.length === 0 ? (
                    <div className="p-8 border border-dashed border-border rounded-xl text-center">
                      <Terminal className="w-8 h-8 text-muted mx-auto mb-2 opacity-50" />
                      <p className="font-mono text-xs text-muted">No custom terminal commands configured yet.</p>
                      <button
                        onClick={() => {
                          setEditingItem({
                            name: '',
                            alias: '',
                            description: '',
                            output: '',
                            category: 'custom',
                            isVisible: true,
                          });
                          setModalType('command');
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono text-accent hover:underline font-bold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add First Custom Command</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {commands.map((cmd) => (
                        <div
                          key={cmd._id}
                          className={`p-5 rounded-xl border bg-surface transition-all ${
                            cmd.isVisible ? 'border-border' : 'border-border/50 opacity-60 bg-surface-subtle/50'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                            <div className="flex items-center flex-wrap gap-2.5">
                              <span className="font-mono text-sm font-bold text-accent px-2.5 py-1 rounded-md bg-accent/10 border border-accent/30">
                                {cmd.name}
                              </span>
                              {cmd.alias && (
                                <span className="font-mono text-xs font-semibold text-text px-2 py-0.5 rounded bg-surface-subtle border border-border">
                                  alias: <span className="text-accent">{cmd.alias}</span>
                                </span>
                              )}
                              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-subtle border border-border text-muted">
                                {cmd.category || 'custom'}
                              </span>
                              {!cmd.isVisible && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/30 font-bold">
                                  HIDDEN
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleToggleCommandVisibility(cmd)}
                                className={`p-1.5 border rounded-lg transition-colors ${
                                  cmd.isVisible
                                    ? 'border-border text-accent hover:bg-accent/10'
                                    : 'border-border text-muted hover:text-text'
                                }`}
                                title={cmd.isVisible ? 'Hide from terminal' : 'Show in terminal'}
                              >
                                {cmd.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => {
                                  setEditingItem({ ...cmd });
                                  setModalType('command');
                                }}
                                className="p-1.5 border border-border rounded-lg text-muted hover:text-accent hover:border-accent transition-colors"
                                title="Edit Command"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setConfirmDialog({
                                    isOpen: true,
                                    title: `Delete Command '${cmd.name}'?`,
                                    message: `This will remove '${cmd.name}' and shorthand alias '${cmd.alias || ''}' from the terminal.`,
                                    onConfirm: async () => {
                                      try {
                                        await deleteCustomCommand(cmd._id);
                                        setCommands(commands.filter((c) => c._id !== cmd._id));
                                        addToast(`Command '${cmd.name}' deleted.`);
                                      } catch (err) {
                                        addToast('Failed to delete command: ' + err.message, 'error');
                                      } finally {
                                        setConfirmDialog({ isOpen: false });
                                      }
                                    },
                                  });
                                }}
                                className="p-1.5 border border-border rounded-lg text-red-500 hover:border-red-500 hover:bg-red-500/10 transition-colors"
                                title="Delete Command"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-3">
                            <p className="text-xs font-mono text-muted">
                              <strong className="text-text">Description:</strong> {cmd.description}
                            </p>
                            <div className="mt-2 p-3 bg-bg/80 rounded-lg border border-border/80 font-mono text-xs text-text/90 whitespace-pre-wrap max-h-36 overflow-y-auto">
                              {cmd.output}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 10: Security & Password */}
              {activeTab === 'security' && (
                <div className="space-y-8">
                  <div className="pb-6 border-b border-border">
                    <span className="mono-label text-accent font-bold">10 // ACCESS CONTROL</span>
                    <h1 className="font-serif text-3xl sm:text-4xl text-text mt-1 font-bold">Change Admin Passphrase</h1>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
                    <div className="space-y-2">
                      <label className="mono-label block text-text font-semibold">CURRENT PASSPHRASE</label>
                      <input
                        type="password"
                        value={pwForm.currentPassword}
                        onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="mono-label block text-text font-semibold">NEW PASSPHRASE (MIN 8 CHARACTERS)</label>
                      <input
                        type="password"
                        value={pwForm.newPassword}
                        onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="mono-label block text-text font-semibold">CONFIRM NEW PASSPHRASE</label>
                      <input
                        type="password"
                        value={pwForm.confirmPassword}
                        onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text text-sm font-mono"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-lg shadow-sm"
                    >
                      {saving ? 'Encrypting & Updating...' : 'Update Passphrase'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Generic Edit/Create Modal */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <h2 className="font-serif text-2xl text-text font-bold">
                {editingItem?._id ? `Edit ${modalType}` : `Create New ${modalType}`}
              </h2>
              <button
                onClick={() => {
                  setModalType(null);
                  setEditingItem(null);
                }}
                className="p-1 border border-border rounded-lg text-muted hover:text-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal for Experience */}
            {modalType === 'experience' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = {
                    ...editingItem,
                    techTags: editingItem.techTagsRaw !== undefined
                      ? editingItem.techTagsRaw.split(',').map(s => s.trim()).filter(Boolean)
                      : (editingItem.techTags || []),
                  };
                  delete payload.techTagsRaw;
                  if (editingItem._id) {
                    const res = await updateExperience(editingItem._id, payload);
                    setExperiences(experiences.map(item => item._id === editingItem._id ? res.data.data : item));
                  } else {
                    const res = await createExperience(payload);
                    setExperiences([...experiences, res.data.data]);
                  }
                  addToast('Experience saved.');
                  setModalType(null);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">COMPANY</label>
                    <input
                      type="text"
                      value={editingItem.company || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">ROLE</label>
                    <input
                      type="text"
                      value={editingItem.role || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="mono-label block text-text mb-1">START DATE</label>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        placeholder="e.g. Sept 2025"
                        value={editingItem.startDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                        className="w-full pl-3.5 pr-10 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                        required
                      />
                      <input
                        type="date"
                        tabIndex={-1}
                        aria-label="Pick start date from calendar"
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const [year, month] = e.target.value.split('-');
                          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
                          const formatted = `${monthNames[parseInt(month, 10) - 1]} ${year}`;
                          setEditingItem({ ...editingItem, startDate: formatted });
                        }}
                        className="absolute right-2.5 opacity-0 w-6 h-6 cursor-pointer"
                        id="exp-start-date-picker"
                      />
                      <label htmlFor="exp-start-date-picker" className="absolute right-2.5 cursor-pointer text-muted hover:text-accent pointer-events-none">
                        <Calendar className="w-4 h-4" />
                      </label>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="mono-label block text-text">END DATE</label>
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...editingItem, endDate: 'Present', isCurrent: true })}
                        className="text-[10px] font-mono text-accent hover:underline uppercase"
                      >
                        Set Present
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        placeholder="Present or e.g. Oct 2025"
                        value={editingItem.endDate || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value, isCurrent: e.target.value.toLowerCase() === 'present' })}
                        className="w-full pl-3.5 pr-10 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                      />
                      <input
                        type="date"
                        tabIndex={-1}
                        aria-label="Pick end date from calendar"
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const [year, month] = e.target.value.split('-');
                          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
                          const formatted = `${monthNames[parseInt(month, 10) - 1]} ${year}`;
                          setEditingItem({ ...editingItem, endDate: formatted, isCurrent: false });
                        }}
                        className="absolute right-2.5 opacity-0 w-6 h-6 cursor-pointer"
                        id="exp-end-date-picker"
                      />
                      <label htmlFor="exp-end-date-picker" className="absolute right-2.5 cursor-pointer text-muted hover:text-accent pointer-events-none">
                        <Calendar className="w-4 h-4" />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="mono-label block text-text mb-1">TYPE</label>
                    <select
                      value={editingItem.type || 'Full-time'}
                      onChange={(e) => setEditingItem({ ...editingItem, type: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-text">DESCRIPTION</label>
                  <textarea
                    rows={4}
                    value={editingItem.description || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                    required
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">TECH TAGS (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    value={editingItem.techTagsRaw !== undefined ? editingItem.techTagsRaw : (editingItem.techTags?.join(', ') || '')}
                    onChange={(e) => setEditingItem({
                      ...editingItem,
                      techTagsRaw: e.target.value,
                    })}
                    placeholder="e.g. React, Node.js, Express, MongoDB"
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Experience
                  </button>
                </div>
              </form>
            )}

            {/* Modal for Project */}
            {modalType === 'project' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = {
                    ...editingItem,
                    techTags: editingItem.techTagsRaw !== undefined
                      ? editingItem.techTagsRaw.split(',').map(s => s.trim()).filter(Boolean)
                      : (editingItem.techTags || []),
                  };
                  delete payload.techTagsRaw;
                  if (editingItem._id) {
                    const res = await updateProject(editingItem._id, payload);
                    setProjects(projects.map(item => item._id === editingItem._id ? res.data.data : item));
                  } else {
                    const res = await createProject(payload);
                    setProjects([...projects, res.data.data]);
                  }
                  addToast('Project saved.');
                  setModalType(null);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">TITLE</label>
                    <input
                      type="text"
                      value={editingItem.title || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">SLUG</label>
                    <input
                      type="text"
                      value={editingItem.slug || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      placeholder="auto-generated from title"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">COMPANY / CLIENT</label>
                    <input
                      type="text"
                      value={editingItem.company || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">ROLE</label>
                    <input
                      type="text"
                      value={editingItem.role || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-text">SHORT DESCRIPTION</label>
                  <textarea
                    rows={2}
                    value={editingItem.shortDescription || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, shortDescription: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">LONG DESCRIPTION</label>
                  <textarea
                    rows={4}
                    value={editingItem.longDescription || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, longDescription: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">BULLET POINTS (ONE PER LINE)</label>
                  <textarea
                    rows={4}
                    value={editingItem.bulletPoints?.join('\n') || ''}
                    onChange={(e) => setEditingItem({
                      ...editingItem,
                      bulletPoints: e.target.value.split('\n').filter(Boolean),
                    })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">TECH TAGS (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    value={editingItem.techTagsRaw !== undefined ? editingItem.techTagsRaw : (editingItem.techTags?.join(', ') || '')}
                    onChange={(e) => setEditingItem({
                      ...editingItem,
                      techTagsRaw: e.target.value,
                    })}
                    placeholder="e.g. React, Node.js, Express, MongoDB"
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">LIVE DEMO URL</label>
                    <input
                      type="text"
                      value={editingItem.liveLink || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, liveLink: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">GITHUB URL</label>
                    <input
                      type="text"
                      value={editingItem.githubLink || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, githubLink: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-text">PRIMARY IMAGE URL (OR UPLOAD)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingItem.images?.[0]?.url || ''}
                      onChange={(e) => {
                        const newImgs = [...(editingItem.images || [])];
                        newImgs[0] = { url: e.target.value, caption: newImgs[0]?.caption || '' };
                        setEditingItem({ ...editingItem, images: newImgs });
                      }}
                      className="flex-1 px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                    <label className="px-3 py-2 border border-border bg-surface text-accent rounded-lg font-mono text-xs uppercase cursor-pointer flex items-center gap-1 shadow-sm font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleFileUpload(e.target.files[0], (url) => {
                              const newImgs = [...(editingItem.images || [])];
                              newImgs[0] = { url, caption: '' };
                              setEditingItem({ ...editingItem, images: newImgs });
                            }, 'projects');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-mono text-xs text-text">
                    <input
                      type="checkbox"
                      checked={!!editingItem.featured}
                      onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                      className="rounded border-border text-accent focus:ring-0"
                    />
                    <span className="font-semibold">Featured on Home</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            )}

            {/* Modal for Skill Category */}
            {modalType === 'skill' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingItem._id) {
                    const res = await updateSkill(editingItem._id, editingItem);
                    setSkills(skills.map(s => s._id === editingItem._id ? res.data.data : s));
                  } else {
                    const res = await createSkill(editingItem);
                    setSkills([...skills, res.data.data]);
                  }
                  addToast('Skill category saved.');
                  setModalType(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="mono-label block text-text">CATEGORY NAME</label>
                  <input
                    type="text"
                    value={editingItem.category || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="mono-label block text-text">SKILLS (NAME &amp; LEVEL)</label>
                  {editingItem.items?.map((it, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="e.g. React.js"
                        value={it.name}
                        onChange={(e) => {
                          const newItems = [...editingItem.items];
                          newItems[idx].name = e.target.value;
                          setEditingItem({ ...editingItem, items: newItems });
                        }}
                        className="flex-1 px-3 py-1.5 border border-border bg-surface-subtle text-text rounded-lg text-xs font-mono"
                        required
                      />
                      <select
                        value={it.level || 'Advanced'}
                        onChange={(e) => {
                          const newItems = [...editingItem.items];
                          newItems[idx].level = e.target.value;
                          setEditingItem({ ...editingItem, items: newItems });
                        }}
                        className="px-3 py-1.5 border border-border bg-surface-subtle text-text rounded-lg text-xs font-mono"
                      >
                        <option value="Advanced">Advanced</option>
                        <option value="Proficient">Proficient</option>
                        <option value="Specialized">Specialized</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const newItems = editingItem.items.filter((_, i) => i !== idx);
                          setEditingItem({ ...editingItem, items: newItems });
                        }}
                        className="p-1 text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem({
                        ...editingItem,
                        items: [...(editingItem.items || []), { name: '', level: 'Advanced' }],
                      });
                    }}
                    className="text-xs font-mono text-accent hover:underline flex items-center gap-1 mt-2 font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Skill</span>
                  </button>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Category
                  </button>
                </div>
              </form>
            )}

            {/* Modal for Certification */}
            {modalType === 'certification' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = {
                    ...editingItem,
                    issueYear: editingItem.issueYear || editingItem.issueDate || '',
                    issueDate: editingItem.issueDate || editingItem.issueYear || '',
                  };
                  if (editingItem._id) {
                    const res = await updateCertification(editingItem._id, payload);
                    setCertifications(certifications.map(c => c._id === editingItem._id ? res.data.data : c));
                  } else {
                    const res = await createCertification(payload);
                    setCertifications([res.data.data, ...certifications]);
                  }
                  addToast('Certification saved.');
                  setModalType(null);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="mono-label block text-text">TITLE</label>
                    <input
                      type="text"
                      placeholder="e.g. Java Full Stack Developer"
                      value={editingItem.title || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">ISSUER</label>
                    <input
                      type="text"
                      placeholder="e.g. EduBridge, ShapeAI"
                      value={editingItem.issuer || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">ISSUE YEAR / DATE</label>
                    <input
                      type="text"
                      placeholder="e.g. 2024, 2023, or May 2024"
                      value={editingItem.issueYear || editingItem.issueDate || ''}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          issueYear: e.target.value,
                          issueDate: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-text">DISPLAY ORDER (NUMERIC)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={editingItem.order ?? 0}
                      onChange={(e) => setEditingItem({ ...editingItem, order: parseInt(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-text">DESCRIPTION</label>
                  <textarea
                    rows={3}
                    placeholder="Brief description of skills, curriculum, or achievements..."
                    value={editingItem.description || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">CERTIFICATE IMAGE (OR UPLOAD TO CLOUD)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://res.cloudinary.com/..."
                      value={editingItem.certificateImage || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, certificateImage: e.target.value })}
                      className="flex-1 px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    />
                    <label className="px-3 py-2 border border-border bg-surface text-accent rounded-lg font-mono text-xs uppercase cursor-pointer flex items-center gap-1 shadow-sm font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleFileUpload(e.target.files[0], (url) => {
                              setEditingItem({ ...editingItem, certificateImage: url });
                            }, 'certificates');
                          }
                        }}
                      />
                    </label>
                  </div>
                  {editingItem.certificateImage && (
                    <div className="mt-2 w-28 h-18 rounded border border-border overflow-hidden bg-surface-subtle flex items-center justify-center p-1">
                      <img
                        src={optimizeImageUrl(editingItem.certificateImage, { width: 300 })}
                        alt="Preview"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mono-label block text-text">EXTERNAL VERIFICATION URL (OPTIONAL)</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editingItem.certificateUrl || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, certificateUrl: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Certificate
                  </button>
                </div>
              </form>
            )}

            {/* Modal for Social Link */}
            {modalType === 'social' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingItem._id) {
                    const res = await updateSocial(editingItem._id, editingItem);
                    setSocials(socials.map(s => s._id === editingItem._id ? res.data.data : s));
                  } else {
                    const res = await createSocial(editingItem);
                    setSocials([...socials, res.data.data]);
                  }
                  addToast('Social link saved.');
                  setModalType(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="mono-label block text-text">PLATFORM</label>
                  <input
                    type="text"
                    placeholder="e.g. LinkedIn, GitHub, Instagram"
                    value={editingItem.platform || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, platform: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">DESTINATION URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editingItem.url || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Social Link
                  </button>
                </div>
              </form>
            )}

            {/* Modal for Custom Terminal Command */}
            {modalType === 'command' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editingItem._id) {
                      const res = await updateCustomCommand(editingItem._id, editingItem);
                      setCommands(commands.map((c) => (c._id === editingItem._id ? res.data.data : c)));
                      addToast('Terminal command updated.');
                    } else {
                      const res = await createCustomCommand(editingItem);
                      setCommands([...commands, res.data.data]);
                      addToast('New terminal command added.');
                    }
                    setModalType(null);
                  } catch (err) {
                    addToast(err.response?.data?.message || 'Failed to save command.', 'error');
                  }
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">COMMAND NAME (PRIMARY)</label>
                    <input
                      type="text"
                      placeholder="e.g. certifications, stack, coffee"
                      value={editingItem.name || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value.toLowerCase().trim() })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-mono"
                      required
                    />
                    <span className="text-[10px] text-muted font-mono block mt-1">Lowercase trigger keyword (e.g. stack)</span>
                  </div>

                  <div>
                    <label className="mono-label block text-text">SHORT INITIALS / ALIAS</label>
                    <input
                      type="text"
                      placeholder="e.g. cert, stk, cf"
                      value={editingItem.alias || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, alias: e.target.value.toLowerCase().trim() })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-mono"
                    />
                    <span className="text-[10px] text-muted font-mono block mt-1">Shorthand abbreviation (e.g. stk)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mono-label block text-text">CATEGORY</label>
                    <select
                      value={editingItem.category || 'custom'}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    >
                      <option value="custom">Custom Command</option>
                      <option value="technical">Technical / Stack</option>
                      <option value="general">General / Info</option>
                      <option value="contact">Contact & Social</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingItem.isVisible !== false}
                        onChange={(e) => setEditingItem({ ...editingItem, isVisible: e.target.checked })}
                        className="w-4 h-4 accent-accent rounded"
                      />
                      <span className="text-xs font-mono text-text">Active / Visible in Terminal</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-text">DESCRIPTION</label>
                  <input
                    type="text"
                    placeholder="Brief description shown in 'help' output index"
                    value={editingItem.description || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="mono-label block text-text">OUTPUT / TERMINAL PAYLOAD</label>
                  <textarea
                    rows={6}
                    placeholder="Enter the multiline terminal response. ASCII formatting and bullet points supported."
                    value={editingItem.output || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, output: e.target.value })}
                    className="w-full px-3.5 py-2 border border-border bg-surface-subtle text-text rounded-lg text-sm font-mono leading-relaxed"
                    required
                  />
                  <span className="text-[10px] text-muted font-mono block mt-1">
                    This text will be returned to the visitor terminal with animated typewriter output.
                  </span>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 border border-border rounded-lg text-xs font-mono uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-accent text-white rounded-lg text-xs font-mono uppercase font-semibold"
                  >
                    Save Command
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ isOpen: false })}
      />
    </>
  );
}
