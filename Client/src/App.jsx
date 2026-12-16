
import { useState } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:5000/api'

async function apiRequest(endpoint, { method = 'GET', token = '', body } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }
  return data
}

function mapComplaintFromApi(item) {
  const createdAt = item.createdAt ? new Date(item.createdAt) : null
  return {
    id: item.ticketId || item.id || item._id,
    studentId: item.studentId || '',
    title: item.title || '',
    department: item.department || '',
    category: item.category || '',
    description: item.description || '',
    attachment: item.attachment || '',
    date: createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString('en-GB')
      : '',
    status: item.status || 'Pending',
    priority: item.priority || 'Medium',
    assignedTo: item.assignedTo || '',
    assignedStaffName: item.assignedStaffName || '',
    assignedDepartment: item.assignedDepartment || '',
    feedback: item.feedback || null,
    history: Array.isArray(item.history) ? item.history : []
  }
}

function App() {
  // LOGIN
  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [userRole, setUserRole] = useState('Student')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentPage, setCurrentPage] = useState('dashboard')

  // Central page navigation handler used by all sidebar links and dashboard actions.
  function openPage(page) {
    setCurrentPage(page)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${page}`)
    }
  }
    // FORGOT PASSWORD STATES
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotUniversityId, setForgotUniversityId] = useState('')
  const [forgotOTP, setForgotOTP] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  // DEPARTMENTS
  const [departments, setDepartments] = useState([
    'IT', 'Library', 'Hostel', 'Security', 'Transport',
    'Accounts', 'Examination Cell', 'Administration',
    'Maintenance', 'Cafeteria'
  ])



  // DEPARTMENT MANAGEMENT
  const [departmentRecords, setDepartmentRecords] = useState([
    { id: 'DEP-001', name: 'IT', head: 'IT Manager', email: 'it@uoh.edu.pk', phone: '0992-000101', location: 'Main Campus', description: 'Information technology and technical support', status: 'Active' },
    { id: 'DEP-002', name: 'Library', head: 'Chief Librarian', email: 'library@uoh.edu.pk', phone: '0992-000102', location: 'Central Library', description: 'Library services and learning resources', status: 'Active' },
    { id: 'DEP-003', name: 'Hostel', head: 'Hostel Warden', email: 'hostel@uoh.edu.pk', phone: '0992-000103', location: 'Hostel Block', description: 'Student accommodation and hostel facilities', status: 'Active' },
    { id: 'DEP-004', name: 'Security', head: 'Security Officer', email: 'security@uoh.edu.pk', phone: '0992-000104', location: 'Main Gate', description: 'Campus safety and security', status: 'Active' },
    { id: 'DEP-005', name: 'Transport', head: 'Transport Officer', email: 'transport@uoh.edu.pk', phone: '0992-000105', location: 'Transport Office', description: 'University transport and routes', status: 'Active' },
    { id: 'DEP-006', name: 'Accounts', head: 'Accounts Officer', email: 'accounts@uoh.edu.pk', phone: '0992-000106', location: 'Admin Block', description: 'Fees, payments and financial records', status: 'Active' },
    { id: 'DEP-007', name: 'Examination Cell', head: 'Controller of Examinations', email: 'exam@uoh.edu.pk', phone: '0992-000107', location: 'Admin Block', description: 'Examinations, results and transcripts', status: 'Active' },
    { id: 'DEP-008', name: 'Administration', head: 'Admin Officer', email: 'admin@uoh.edu.pk', phone: '0992-000108', location: 'Admin Block', description: 'General university administration', status: 'Active' },
    { id: 'DEP-009', name: 'Maintenance', head: 'Maintenance Supervisor', email: 'maintenance@uoh.edu.pk', phone: '0992-000109', location: 'Facilities Office', description: 'Campus buildings and utilities maintenance', status: 'Active' },
    { id: 'DEP-010', name: 'Cafeteria', head: 'Cafeteria Manager', email: 'cafeteria@uoh.edu.pk', phone: '0992-000110', location: 'Student Centre', description: 'Food services and cafeteria facilities', status: 'Active' }
  ])
  const emptyDepartmentForm = { id: '', name: '', head: '', email: '', phone: '', location: '', description: '', status: 'Active' }
  const [departmentForm, setDepartmentForm] = useState(emptyDepartmentForm)
  const [departmentSearch, setDepartmentSearch] = useState('')
  const [departmentStatusFilter, setDepartmentStatusFilter] = useState('All')
  const [showDepartmentForm, setShowDepartmentForm] = useState(false)
  const [editingDepartmentId, setEditingDepartmentId] = useState(null)
  const [departmentMessage, setDepartmentMessage] = useState('')
  const [departmentFormError, setDepartmentFormError] = useState('')

  // COMPLAINT CATEGORY RECORDS
  const [complaintCategories, setComplaintCategories] = useState([
    { id: 'CAT-001', name: 'Academic Issues', department: 'Administration', description: 'Course registration, timetable and academic matters', priority: 'Medium', status: 'Active' },
    { id: 'CAT-002', name: 'IT & Technical Support', department: 'IT', description: 'Portal, internet, computer and technical issues', priority: 'High', status: 'Active' },
    { id: 'CAT-003', name: 'Hostel Facilities', department: 'Hostel', description: 'Room allocation, maintenance and hostel facilities', priority: 'Medium', status: 'Active' },
    { id: 'CAT-004', name: 'Transport Services', department: 'Transport', description: 'University buses, routes and transport facilities', priority: 'Medium', status: 'Active' },
    { id: 'CAT-005', name: 'Library Services', department: 'Library', description: 'Library access, books and study facilities', priority: 'Low', status: 'Active' },
    { id: 'CAT-006', name: 'Examination & Results', department: 'Examination Cell', description: 'Examination schedules, results and transcripts', priority: 'High', status: 'Active' },
    { id: 'CAT-007', name: 'Fees & Accounts', department: 'Accounts', description: 'Fee vouchers, payments and account queries', priority: 'Medium', status: 'Active' },
    { id: 'CAT-008', name: 'Campus Maintenance', department: 'Maintenance', description: 'Classrooms, washrooms, electricity and water', priority: 'Medium', status: 'Active' }
  ])
  const emptyCategoryForm = { id: '', name: '', department: '', description: '', priority: 'Medium', status: 'Active' }
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [categorySearch, setCategorySearch] = useState('')
  const [categoryDepartmentFilter, setCategoryDepartmentFilter] = useState('All')
  const [categoryStatusFilter, setCategoryStatusFilter] = useState('All')
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [categoryMessage, setCategoryMessage] = useState('')
  const [categoryFormError, setCategoryFormError] = useState('')

  // STUDENT RECORDS
  const [students, setStudents] = useState([
    {
      id: 'F23-0505',
      name: 'Muhammad Ali',
      email: 'ali@uoh.edu.pk',
      department: 'Computer Science',
      phone: '03001234567',
      status: 'Active'
    },
    {
      id: 'ABC-123',
      name: 'Ayesha Khan',
      email: 'ayesha@uoh.edu.pk',
      department: 'Management Sciences',
      phone: '03011234567',
      status: 'Active'
    },
    {
      id: 'F23-0506',
      name: 'Usman Ahmad',
      email: 'usman@uoh.edu.pk',
      department: 'Computer Science',
      phone: '03021234567',
      status: 'Inactive'
    },
    {
      id: 'F23-0507',
      name: 'Fatima Noor',
      email: 'fatima@uoh.edu.pk',
      department: 'English',
      phone: '03031234567',
      status: 'Active'
    }
  ])

  const [studentSearch, setStudentSearch] = useState('')
  const [studentDepartmentFilter, setStudentDepartmentFilter] = useState('All')
  const [studentStatusFilter, setStudentStatusFilter] = useState('All')
  const [showStudentForm, setShowStudentForm] = useState(false)
  const [editingStudentId, setEditingStudentId] = useState(null)
  const [studentMessage, setStudentMessage] = useState('')
  const [studentFormError, setStudentFormError] = useState('')

  const emptyStudentForm = {
    id: '',
    name: '',
    email: '',
    department: '',
    phone: '',
    status: 'Active'
  }

  const [studentForm, setStudentForm] = useState(emptyStudentForm)

  // COMPLAINT RECORDS
  const [complaints, setComplaints] = useState([
    {
      id: 'UOH-1001',
      studentId: 'F23-0505',
      title: 'Internet Issue',
      department: 'IT',
      category: 'Technical Issue',
      description: 'Internet is not working properly.',
      date: '01 Dec 2026',
      status: 'Pending',
      priority: 'Medium',
      assignedTo: '',
      assignedDepartment: ''
    },
    {
      id: 'UOH-1002',
      studentId: 'ABC-123',
      title: 'Library Card Issue',
      department: 'Library',
      category: 'Administrative Issue',
      description: 'Unable to use library card.',
      date: '28 Nov 2026',
      status: 'In Progress',
      priority: 'Medium',
      assignedTo: '',
      assignedDepartment: ''
    },
    {
      id: 'UOH-1003',
      studentId: 'F23-0505',
      title: 'Classroom Fan',
      department: 'Maintenance',
      category: 'Facilities',
      description: 'Classroom fan is not working.',
      date: '25 Nov 2026',
      status: 'Resolved',
      priority: 'Low',
      assignedTo: '',
      assignedDepartment: ''
    }
  ])

  // STAFF
  const staffByDepartment = {
    IT: ['Ali Ahmad', 'Usman Khan'],
    Library: ['Sara Ahmed', 'Ayesha Noor'],
    Hostel: ['Bilal Hussain', 'Hamza Ali'],
    Security: ['Imran Shah', 'Asad Khan'],
    Transport: ['Kashif Mehmood', 'Naveed Iqbal'],
    Accounts: ['Zainab Malik', 'Hassan Raza'],
    'Examination Cell': ['Farah Iqbal', 'Omar Farooq'],
    Administration: ['Sana Tariq', 'Waqas Ahmed'],
    Maintenance: ['Noman Akhtar', 'Salman Shah'],
    Cafeteria: ['Hira Khan', 'Fahad Ali']
  }


  // MANAGE STAFF RECORDS
  const [staffMembers, setStaffMembers] = useState([
    { id: 'STF-001', name: 'Ali Ahmad', designation: 'IT Support Officer', department: 'IT', email: 'ali.ahmad@uoh.edu.pk', phone: '03001234567', status: 'Active' },
    { id: 'STF-002', name: 'Usman Khan', designation: 'Network Administrator', department: 'IT', email: 'usman.khan@uoh.edu.pk', phone: '03011234567', status: 'Active' },
    { id: 'STF-003', name: 'Sara Ahmed', designation: 'Librarian', department: 'Library', email: 'sara.ahmed@uoh.edu.pk', phone: '03021234567', status: 'Active' },
    { id: 'STF-004', name: 'Bilal Hussain', designation: 'Hostel Warden', department: 'Hostel', email: 'bilal.hussain@uoh.edu.pk', phone: '03031234567', status: 'Inactive' },
    { id: 'STF-005', name: 'Imran Shah', designation: 'Security Officer', department: 'Security', email: 'imran.shah@uoh.edu.pk', phone: '03041234567', status: 'Active' },
    { id: 'STF-006', name: 'Kashif Mehmood', designation: 'Transport Supervisor', department: 'Transport', email: 'kashif.mehmood@uoh.edu.pk', phone: '03051234567', status: 'Active' }
  ])
  const emptyStaffForm = { id: '', name: '', designation: '', department: '', email: '', phone: '', status: 'Active' }
  const [staffForm, setStaffForm] = useState(emptyStaffForm)
  const [staffSearch, setStaffSearch] = useState('')
  const [staffDepartmentFilter, setStaffDepartmentFilter] = useState('All')
  const [staffStatusFilter, setStaffStatusFilter] = useState('All')
  const [showStaffForm, setShowStaffForm] = useState(false)
  const [editingStaffId, setEditingStaffId] = useState(null)
  const [staffMessage, setStaffMessage] = useState('')
  const [staffFormError, setStaffFormError] = useState('')

  const adminMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: '▦' },
    { id: 'allComplaints', label: 'All Complaints', icon: '▤' },
    { id: 'manageComplaints', label: 'Manage Complaints', icon: '☷' },
    { id: 'assignComplaints', label: 'Assign Complaints', icon: '↗' },
    { id: 'manageStudents', label: 'Manage Students', icon: '♙' },
    { id: 'manageStaff', label: 'Manage Staff', icon: '♧' },
    { id: 'manageDepartments', label: 'Manage Departments', icon: '▥' },
    { id: 'manageCategories', label: 'Manage Categories', icon: '▦' },
    { id: 'reports', label: 'Reports & Analytics', icon: '▧' },
    { id: 'notifications', label: 'Notifications', icon: '♢' },
    { id: 'auditLogs', label: 'Audit Logs', icon: '◷' }
  ]

  const adminPageTitles = {
    allComplaints: 'All Complaints',
    manageComplaints: 'Manage Complaints',
    assignComplaints: 'Assign Complaints',
    manageStudents: 'Manage Students',
    manageStaff: 'Manage Staff',
    manageDepartments: 'Manage Departments',
    manageCategories: 'Manage Categories',
    reports: 'Reports & Analytics',
    notifications: 'Notifications',
    auditLogs: 'Audit Logs'
  }

  // STUDENT COMPLAINT FORM
  const [title, setTitle] = useState('')
  const [department, setDepartment] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [formMessage, setFormMessage] = useState('')

  // ASSIGNMENT FORM
  const [selectedComplaintId, setSelectedComplaintId] = useState('')
  const [assignmentDepartment, setAssignmentDepartment] = useState('')
  const [assignedStaff, setAssignedStaff] = useState('')
  const [assignmentPriority, setAssignmentPriority] = useState('Medium')
  const [assignmentSearch, setAssignmentSearch] = useState('')
  const [assignmentFilter, setAssignmentFilter] = useState('Unassigned')
  const [assignmentMessage, setAssignmentMessage] = useState('')

  // SEPARATE ALL COMPLAINTS / MANAGE COMPLAINTS CONTROLS
  const [allSearch, setAllSearch] = useState('')
  const [allStatusFilter, setAllStatusFilter] = useState('All')
  const [allDepartmentFilter, setAllDepartmentFilter] = useState('All')
  const [manageSearch, setManageSearch] = useState('')
  const [manageStatusFilter, setManageStatusFilter] = useState('All')
  const [managePriorityFilter, setManagePriorityFilter] = useState('All')
  const [viewComplaint, setViewComplaint] = useState(null)
  const [complaintNotice, setComplaintNotice] = useState('')


  const normalizedStaffId = studentId.trim().toUpperCase()
  const currentStaff = staffMembers.find(s => String(s.id || '').trim().toUpperCase() === normalizedStaffId) || {
    id: studentId.trim(), name: 'Staff Member', designation: 'Staff', department: '', email: '', phone: '', status: 'Active'
  }
  const staffComplaints = complaints.filter(c =>
    String(c.assignedTo || '').trim().toUpperCase() === normalizedStaffId ||
    String(c.assignedTo || '').trim().toLowerCase() === currentStaff.name.trim().toLowerCase()
  )
  const [staffComplaintSearch, setStaffComplaintSearch] = useState('')
  const [staffComplaintStatus, setStaffComplaintStatus] = useState('All')
  const [staffDetailComplaint, setStaffDetailComplaint] = useState(null)
  const [staffRemarkDraft, setStaffRemarkDraft] = useState('')
  const [staffProfileName, setStaffProfileName] = useState('')
  const [staffProfileEmail, setStaffProfileEmail] = useState('')
  const [staffProfilePhone, setStaffProfilePhone] = useState('')
  const [staffProfileMessage, setStaffProfileMessage] = useState('')
  const filteredStaffComplaints = staffComplaints.filter(c => {
    const term = staffComplaintSearch.trim().toLowerCase()
    const matchesTerm = !term || [c.id, c.title, c.studentId, c.department, c.category].some(v => String(v || '').toLowerCase().includes(term))
    return matchesTerm && (staffComplaintStatus === 'All' || c.status === staffComplaintStatus)
  })

  const normalizedStudentId = studentId.trim().toUpperCase()
  const visibleComplaints = userRole === 'Admin'
    ? complaints
    : complaints.filter(c => String(c.studentId || '').trim().toUpperCase() === normalizedStudentId)

  // REPORTS & ANALYTICS CONTROLS
  const [reportDepartmentFilter, setReportDepartmentFilter] = useState('All')
  const [reportStatusFilter, setReportStatusFilter] = useState('All')
  const [reportSearch, setReportSearch] = useState('')

  // NOTIFICATIONS MODULE
  const [notifications, setNotifications] = useState([
    { id: 'NTF-001', title: 'Welcome to UOH Complaint Portal', message: 'The University of Haripur Student Complaint Management Portal is available for submitting and tracking complaints.', audience: 'All Users', type: 'General', date: '06 Dec 2026', read: false },
    { id: 'NTF-002', title: 'Complaint Review Reminder', message: 'Please review pending complaints and ensure that they are forwarded to the relevant departments.', audience: 'Staff', type: 'Important', date: '05 Dec 2026', read: false },
    { id: 'NTF-003', title: 'Portal Information', message: 'You can track complaint progress from your portal dashboard using your student account.', audience: 'Students', type: 'General', date: '04 Dec 2026', read: true }
  ])
  const [notificationTitle, setNotificationTitle] = useState('')
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationAudience, setNotificationAudience] = useState('All Users')
  const [notificationType, setNotificationType] = useState('General')
  const [notificationFilter, setNotificationFilter] = useState('All')
  const [notificationSearch, setNotificationSearch] = useState('')
  const [notificationFeedback, setNotificationFeedback] = useState('')

  // STUDENT PROFILE CONTROLS
  const currentStudent = students.find(s => String(s.id || '').trim().toUpperCase() === normalizedStudentId) || {
    id: studentId.trim(), name: 'Student', email: '', department: '', phone: '', status: 'Active'
  }
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' })
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [studentNotificationSearch, setStudentNotificationSearch] = useState('')
  const [studentNotificationFilter, setStudentNotificationFilter] = useState('All')
  const studentNotifications = notifications.filter(item =>
    item.audience === 'All Users' || item.audience === 'Students'
  ).filter(item => {
    const term = studentNotificationSearch.trim().toLowerCase()
    const matchesSearch = !term || [item.title, item.message, item.id].some(value => String(value || '').toLowerCase().includes(term))
    const matchesFilter = studentNotificationFilter === 'All' ||
      (studentNotificationFilter === 'Unread' && !item.read) ||
      (studentNotificationFilter === 'Read' && item.read)
    return matchesSearch && matchesFilter
  })

  function openStudentProfile() {
    const record = students.find(s => String(s.id || '').trim().toUpperCase() === normalizedStudentId)
    setProfileForm({ name: record?.name || '', email: record?.email || '', phone: record?.phone || '' })
    setProfileMessage('')
    setProfileError('')
    openPage('studentProfile')
  }

  function saveStudentProfile(event) {
    event.preventDefault()
    setProfileMessage('')
    setProfileError('')
    if (!profileForm.name.trim() || !profileForm.email.trim() || !profileForm.phone.trim()) {
      setProfileError('Please complete your name, email and phone number.')
      return
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email.trim())
    if (!emailValid) {
      setProfileError('Please enter a valid email address.')
      return
    }
    setStudents(prev => prev.map(s => String(s.id || '').trim().toUpperCase() === normalizedStudentId
      ? { ...s, name: profileForm.name.trim(), email: profileForm.email.trim(), phone: profileForm.phone.trim() }
      : s
    ))
    setProfileMessage('Your profile has been updated successfully.')
  }

  // AUDIT LOGS MODULE
  const [auditLogs] = useState([
    { id: 'LOG-1001', actor: 'Admin', role: 'Administrator', action: 'Login', module: 'Authentication', target: 'Admin Portal', date: '06 Dec 2026', time: '09:15 AM', ip: '192.168.1.10', status: 'Success', details: 'Administrator signed in to the portal.' },
    { id: 'LOG-1002', actor: 'Admin', role: 'Administrator', action: 'Complaint Assigned', module: 'Assign Complaints', target: 'UOH-1001', date: '06 Dec 2026', time: '09:32 AM', ip: '192.168.1.10', status: 'Success', details: 'Complaint assigned to the IT department.' },
    { id: 'LOG-1003', actor: 'Ali Ahmad', role: 'Staff', action: 'Status Updated', module: 'Manage Complaints', target: 'UOH-1002', date: '06 Dec 2026', time: '10:05 AM', ip: '192.168.1.24', status: 'Success', details: 'Complaint status changed to In Progress.' },
    { id: 'LOG-1004', actor: 'Admin', role: 'Administrator', action: 'Student Updated', module: 'Manage Students', target: 'F23-0505', date: '05 Dec 2026', time: '02:40 PM', ip: '192.168.1.10', status: 'Success', details: 'Student profile information was updated.' },
    { id: 'LOG-1005', actor: 'Admin', role: 'Administrator', action: 'Notification Sent', module: 'Notifications', target: 'NTF-001', date: '05 Dec 2026', time: '01:20 PM', ip: '192.168.1.10', status: 'Success', details: 'Announcement sent to all users.' },
    { id: 'LOG-1006', actor: 'Usman Khan', role: 'Staff', action: 'Login Failed', module: 'Authentication', target: 'Staff Portal', date: '04 Dec 2026', time: '08:51 AM', ip: '192.168.1.31', status: 'Failed', details: 'Sign-in attempt was unsuccessful.' },
    { id: 'LOG-1007', actor: 'Admin', role: 'Administrator', action: 'Category Created', module: 'Manage Categories', target: 'CAT-008', date: '03 Dec 2026', time: '11:10 AM', ip: '192.168.1.10', status: 'Success', details: 'A complaint category was added.' },
    { id: 'LOG-1008', actor: 'Sara Ahmed', role: 'Staff', action: 'Complaint Viewed', module: 'Manage Complaints', target: 'UOH-1003', date: '02 Dec 2026', time: '03:05 PM', ip: '192.168.1.28', status: 'Success', details: 'Complaint record was opened for review.' }
  ])
  const [auditSearch, setAuditSearch] = useState('')
  const [auditActionFilter, setAuditActionFilter] = useState('All')
  const [auditStatusFilter, setAuditStatusFilter] = useState('All')
  const [auditRoleFilter, setAuditRoleFilter] = useState('All')
  const [selectedAuditLog, setSelectedAuditLog] = useState(null)

  const filteredAuditLogs = auditLogs.filter(log => {
    const term = auditSearch.trim().toLowerCase()
    const matchesSearch = !term || [log.id, log.actor, log.role, log.action, log.module, log.target, log.details, log.ip]
      .some(value => String(value || '').toLowerCase().includes(term))
    return matchesSearch &&
      (auditActionFilter === 'All' || log.action === auditActionFilter) &&
      (auditStatusFilter === 'All' || log.status === auditStatusFilter) &&
      (auditRoleFilter === 'All' || log.role === auditRoleFilter)
  })

  function exportAuditLogsCSV() {
    const headers = ['Log ID', 'User', 'Role', 'Action', 'Module', 'Target', 'Date', 'Time', 'IP Address', 'Status', 'Details']
    const rows = filteredAuditLogs.map(log => [log.id, log.actor, log.role, log.action, log.module, log.target, log.date, log.time, log.ip, log.status, log.details])
    const csv = [headers, ...rows].map(row => row.map(value => `\"${String(value ?? '').replace(/"/g, '""')}\"`).join(',')).join('\\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'uoh-audit-logs.csv'
    link.click()
    URL.revokeObjectURL(url)
  }


  const filteredNotifications = notifications.filter(item => {
    const term = notificationSearch.trim().toLowerCase()
    const matchesSearch = !term || [item.title, item.message, item.id, item.audience].some(v => String(v || '').toLowerCase().includes(term))
    const matchesFilter = notificationFilter === 'All' ||
      (notificationFilter === 'Unread' && !item.read) ||
      (notificationFilter === 'Read' && item.read) ||
      item.type === notificationFilter
    return matchesSearch && matchesFilter
  })
  const unreadNotificationCount = notifications.filter(item => !item.read).length

  function sendNotification(event) {
    event.preventDefault()
    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      setNotificationFeedback('Please enter both a notification title and message.')
      return
    }
    const newNotification = {
      id: `NTF-${String(Date.now()).slice(-6)}`,
      title: notificationTitle.trim(),
      message: notificationMessage.trim(),
      audience: notificationAudience,
      type: notificationType,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      read: false
    }
    setNotifications(prev => [newNotification, ...prev])
    setNotificationTitle('')
    setNotificationMessage('')
    setNotificationFeedback('Notification added to the frontend notification centre.')
  }

  function markNotificationRead(id) {
    setNotifications(prev => prev.map(item => item.id === id ? { ...item, read: true } : item))
  }

  function markAllNotificationsRead() {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })))
  }

  function deleteNotification(id) {
    setNotifications(prev => prev.filter(item => item.id !== id))
  }

  const reportComplaints = complaints.filter(c => {
    const matchesDepartment = reportDepartmentFilter === 'All' || c.department === reportDepartmentFilter
    const matchesStatus = reportStatusFilter === 'All' || c.status === reportStatusFilter
    const term = reportSearch.trim().toLowerCase()
    const matchesSearch = !term || [c.id, c.title, c.studentId, c.department, c.category]
      .some(value => String(value || '').toLowerCase().includes(term))
    return matchesDepartment && matchesStatus && matchesSearch
  })

  const reportTotal = reportComplaints.length
  const reportResolved = reportComplaints.filter(c => c.status === 'Resolved').length
  const reportPending = reportComplaints.filter(c => c.status === 'Pending').length
  const reportInProgress = reportComplaints.filter(c => c.status === 'In Progress').length
  const reportResolutionRate = reportTotal ? Math.round((reportResolved / reportTotal) * 100) : 0
  const reportDepartments = [...new Set(complaints.map(c => c.department).filter(Boolean))]
  const reportDepartmentCounts = reportDepartments.map(name => ({
    name,
    count: reportComplaints.filter(c => c.department === name).length
  })).sort((a, b) => b.count - a.count)
  const reportStatusCounts = [
    { name: 'Pending', count: reportComplaints.filter(c => c.status === 'Pending').length },
    { name: 'In Progress', count: reportComplaints.filter(c => c.status === 'In Progress').length },
    { name: 'Resolved', count: reportComplaints.filter(c => c.status === 'Resolved').length }
  ]
  const reportMaxDepartmentCount = Math.max(1, ...reportDepartmentCounts.map(item => item.count))

  function exportReportsCSV() {
    const headers = ['Complaint ID', 'Student ID', 'Title', 'Department', 'Category', 'Date', 'Priority', 'Status', 'Assigned To']
    const rows = reportComplaints.map(c => [c.id, c.studentId, c.title, c.department, c.category, c.date, c.priority, c.status, c.assignedTo])
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'uoh-complaints-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  // LOGIN / BACKEND API
  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')

    if (!studentId.trim() || !password.trim()) {
      setMessage('Please enter your ID and Password.')
      return
    }

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          universityId: studentId.trim().toUpperCase(),
          password
        }
      })

      if (data.requiresPasswordSetup) {
        setMessage(data.message || 'Please complete your password setup first.')
        return
      }

      if (!data.token || !data.user) {
        setMessage(data.message || 'Login response is incomplete. Please contact the administrator.')
        return
      }

      const actualRole = String(data.user.role || '').toLowerCase()
      const selectedRole = userRole.toLowerCase()
      if (actualRole !== selectedRole) {
        setMessage('Selected role does not match your account.')
        return
      }

      localStorage.setItem('uohToken', data.token)
      localStorage.setItem('uohUser', JSON.stringify(data.user))
      const displayRole = actualRole === 'admin' ? 'Admin' : actualRole === 'staff' ? 'Staff' : 'Student'
      const loggedInId = String(data.user.universityId || studentId).toUpperCase()
      setStudentId(loggedInId)
      setUserRole(displayRole)
      setIsLoggedIn(true)
      setCurrentPage('dashboard')
      setPassword('')

      try {
        if (actualRole === 'student') {
          const complaintData = await apiRequest('/complaints/my-complaints', { token: data.token })
          setComplaints(Array.isArray(complaintData.complaints) ? complaintData.complaints.map(mapComplaintFromApi) : [])
        } else if (actualRole === 'staff') {
          const complaintData = await apiRequest('/complaints/assigned', { token: data.token })
          setComplaints(Array.isArray(complaintData.complaints) ? complaintData.complaints.map(mapComplaintFromApi) : [])
          setStaffMembers([{ ...data.user, id: data.user.universityId }])
        } else if (actualRole === 'admin') {
          const [complaintData, userData] = await Promise.all([
            apiRequest('/complaints/all', { token: data.token }),
            apiRequest('/users', { token: data.token })
          ])
          setComplaints(Array.isArray(complaintData.complaints) ? complaintData.complaints.map(mapComplaintFromApi) : [])
          const users = Array.isArray(userData.users) ? userData.users : []
          setStudents(users.filter(user => user.role === 'student').map(user => ({ ...user, id: user.universityId })))
          setStaffMembers(users.filter(user => user.role === 'staff').map(user => ({ ...user, id: user.universityId })))
        }
      } catch (fetchError) {
        setFormMessage(fetchError.message || 'Could not load dashboard data.')
      }
    } catch (error) {
      setMessage(error.message || 'Unable to connect to server. Please try again.')
    }
  }
// FORGOT PASSWORD API FUNCTIONS
  function closeForgotPassword() {
    setShowForgotPassword(false)
    setForgotStep(1)
    setForgotUniversityId('')
    setForgotOTP('')
    setNewPassword('')
    setConfirmNewPassword('')
    setForgotMessage('')
    setForgotLoading(false)
  }

  async function handleSendOTP(e) {
    e.preventDefault()
    if (!forgotUniversityId.trim()) {
      setForgotMessage('Please enter your University ID.')
      return
    }

    try {
      setForgotLoading(true)
      setForgotMessage('')
      const data = await apiRequest('/auth/send-otp', {
        method: 'POST',
        body: { universityId: forgotUniversityId.trim().toUpperCase() }
      })
      setForgotUniversityId(forgotUniversityId.trim().toUpperCase())
      setForgotStep(2)
      setForgotMessage(data.message || 'OTP sent to your registered email address.')
    } catch (error) {
      setForgotMessage(error.message || 'Unable to send OTP. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  async function handleVerifyOTP(e) {
    e.preventDefault()
    if (!/^\d{6}$/.test(forgotOTP.trim())) {
      setForgotMessage('Please enter the valid 6-digit OTP.')
      return
    }

    try {
      setForgotLoading(true)
      setForgotMessage('')
      const data = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: {
          universityId: forgotUniversityId.trim().toUpperCase(),
          otp: forgotOTP.trim()
        }
      })
      setForgotStep(3)
      setForgotMessage(data.message || 'OTP verified successfully.')
    } catch (error) {
      setForgotMessage(error.message || 'OTP verification failed. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault()
    if (newPassword.length < 8) {
      setForgotMessage('Password must contain at least 8 characters.')
      return
    }
    if (newPassword !== confirmNewPassword) {
      setForgotMessage('Passwords do not match.')
      return
    }

    try {
      setForgotLoading(true)
      setForgotMessage('')
      const data = await apiRequest('/auth/setup-password', {
        method: 'POST',
        body: {
          universityId: forgotUniversityId.trim().toUpperCase(),
          password: newPassword,
          confirmPassword: confirmNewPassword
        }
      })
      setForgotStep(4)
      setForgotOTP('')
      setNewPassword('')
      setConfirmNewPassword('')
      setForgotMessage(data.message || 'Password updated successfully. You can now log in.')
    } catch (error) {
      setForgotMessage(error.message || 'Password reset failed. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }
  // LOGIN
  function handleLogout() {
  localStorage.removeItem('uohToken')
  localStorage.removeItem('uohUser')

  setIsLoggedIn(false)
  setCurrentPage('dashboard')
  setPassword('')
  setStudentId('')
  setUserRole('Student')
  setShowPassword(false)
  setFormMessage('')
  setMessage('')
}

  // STUDENT MANAGEMENT FUNCTIONS
  function openAddStudent() {
    setEditingStudentId(null)
    setStudentForm(emptyStudentForm)
    setStudentFormError('')
    setStudentMessage('')
    setShowStudentForm(true)
  }

  function openEditStudent(student) {
    setEditingStudentId(student.id)
    setStudentForm({ ...student })
    setStudentFormError('')
    setStudentMessage('')
    setShowStudentForm(true)
  }

  function handleStudentFormChange(e) {
    const { name, value } = e.target
    setStudentForm(prev => ({ ...prev, [name]: value }))
  }

  function handleStudentSubmit(e) {
    e.preventDefault()
    setStudentFormError('')
    setStudentMessage('')

    const cleanedId = studentForm.id.trim()
    const cleanedName = studentForm.name.trim()
    const cleanedEmail = studentForm.email.trim()

    if (!cleanedId || !cleanedName || !cleanedEmail || !studentForm.department) {
      setStudentFormError('Please complete all required fields.')
      return
    }

    const duplicate = students.some(
      s => s.id.toLowerCase() === cleanedId.toLowerCase() &&
        s.id !== editingStudentId
    )

    if (duplicate) {
      setStudentFormError('This Student ID already exists.')
      return
    }

    if (editingStudentId) {
      setStudents(prev => prev.map(s =>
        s.id === editingStudentId
          ? { ...studentForm, id: cleanedId, name: cleanedName, email: cleanedEmail }
          : s
      ))
      setStudentMessage('Student record updated successfully.')
    } else {
      setStudents(prev => [
        ...prev,
        { ...studentForm, id: cleanedId, name: cleanedName, email: cleanedEmail }
      ])
      setStudentMessage('New student added successfully.')
    }

    setShowStudentForm(false)
    setStudentForm(emptyStudentForm)
    setEditingStudentId(null)
  }

  function handleDeleteStudent(id) {
    const confirmed = window.confirm(
      `Are you sure you want to delete student ${id}?`
    )

    if (!confirmed) return

    setStudents(prev => prev.filter(s => s.id !== id))
    setStudentMessage(`Student ${id} deleted successfully.`)
  }

  function toggleStudentStatus(student) {
    const newStatus = student.status === 'Active' ? 'Inactive' : 'Active'

    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, status: newStatus } : s
    ))

    setStudentMessage(`${student.name}'s status changed to ${newStatus}.`)
  }

  const filteredStudents = students.filter(student => {
    const search = studentSearch.toLowerCase()

    const matchesSearch =
      student.id.toLowerCase().includes(search) ||
      student.name.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search)

    const matchesDepartment =
      studentDepartmentFilter === 'All' ||
      student.department === studentDepartmentFilter

    const matchesStatus =
      studentStatusFilter === 'All' ||
      student.status === studentStatusFilter

    return matchesSearch && matchesDepartment && matchesStatus
  })




  // DEPARTMENT MANAGEMENT FUNCTIONS
  function openAddDepartment() {
    setEditingDepartmentId(null)
    const next = Math.max(0, ...departmentRecords.map(d => Number(d.id.replace('DEP-', '')) || 0)) + 1
    setDepartmentForm({ ...emptyDepartmentForm, id: `DEP-${String(next).padStart(3, '0')}` })
    setDepartmentFormError('')
    setDepartmentMessage('')
    setShowDepartmentForm(true)
  }

  function openEditDepartment(department) {
    setEditingDepartmentId(department.id)
    setDepartmentForm({ ...department })
    setDepartmentFormError('')
    setDepartmentMessage('')
    setShowDepartmentForm(true)
  }

  function handleDepartmentFormChange(e) {
    const { name, value } = e.target
    setDepartmentForm(prev => ({ ...prev, [name]: value }))
  }

  function handleDepartmentSubmit(e) {
    e.preventDefault()
    const cleaned = { ...departmentForm, id: departmentForm.id.trim(), name: departmentForm.name.trim(), head: departmentForm.head.trim(), email: departmentForm.email.trim(), phone: departmentForm.phone.trim(), location: departmentForm.location.trim(), description: departmentForm.description.trim() }
    if (!cleaned.name || !cleaned.head || !cleaned.email) {
      setDepartmentFormError('Department name, head and email are required.')
      return
    }
    const duplicate = departmentRecords.some(d => d.name.toLowerCase() === cleaned.name.toLowerCase() && d.id !== editingDepartmentId)
    if (duplicate) {
      setDepartmentFormError('A department with this name already exists.')
      return
    }
    if (editingDepartmentId) {
      const oldName = departmentRecords.find(d => d.id === editingDepartmentId)?.name
      setDepartmentRecords(prev => prev.map(d => d.id === editingDepartmentId ? cleaned : d))
      setDepartments(prev => prev.map(name => name === oldName ? cleaned.name : name))
      setComplaintCategories(prev => prev.map(c => c.department === oldName ? { ...c, department: cleaned.name } : c))
      setStaffMembers(prev => prev.map(m => m.department === oldName ? { ...m, department: cleaned.name } : m))
      setDepartmentMessage('Department updated successfully.')
    } else {
      setDepartmentRecords(prev => [...prev, cleaned])
      setDepartments(prev => [...prev, cleaned.name])
      setDepartmentMessage('New department added successfully.')
    }
    setShowDepartmentForm(false)
    setDepartmentForm(emptyDepartmentForm)
    setEditingDepartmentId(null)
    setDepartmentFormError('')
  }

  function toggleDepartmentStatus(department) {
    const status = department.status === 'Active' ? 'Inactive' : 'Active'
    setDepartmentRecords(prev => prev.map(d => d.id === department.id ? { ...d, status } : d))
    setDepartmentMessage(`${department.name} changed to ${status}.`)
  }

  function deleteDepartment(department) {
    const inUseByCategory = complaintCategories.some(c => c.department === department.name)
    const inUseByStaff = staffMembers.some(m => m.department === department.name)
    if (inUseByCategory || inUseByStaff) {
      setDepartmentMessage(`Cannot delete ${department.name}: it is currently assigned to categories or staff. Reassign those records first.`)
      return
    }
    if (!window.confirm(`Delete department "${department.name}"?`)) return
    setDepartmentRecords(prev => prev.filter(d => d.id !== department.id))
    setDepartments(prev => prev.filter(name => name !== department.name))
    setDepartmentMessage(`${department.name} deleted successfully.`)
  }

  const filteredDepartments = departmentRecords.filter(d => {
    const q = departmentSearch.trim().toLowerCase()
    const matches = !q || [d.id, d.name, d.head, d.email, d.phone, d.location].some(v => String(v || '').toLowerCase().includes(q))
    return matches && (departmentStatusFilter === 'All' || d.status === departmentStatusFilter)
  })

  // COMPLAINT CATEGORY MANAGEMENT
  function openAddCategory() {
    setEditingCategoryId(null)
    const nextNumber = Math.max(0, ...complaintCategories.map(c => Number(c.id.replace('CAT-', '')) || 0)) + 1
    setCategoryForm({ ...emptyCategoryForm, id: `CAT-${String(nextNumber).padStart(3, '0')}` })
    setCategoryFormError('')
    setCategoryMessage('')
    setShowCategoryForm(true)
  }

  function openEditCategory(category) {
    setEditingCategoryId(category.id)
    setCategoryForm({ ...category })
    setCategoryFormError('')
    setCategoryMessage('')
    setShowCategoryForm(true)
  }

  function handleCategoryFormChange(e) {
    const { name, value } = e.target
    setCategoryForm(prev => ({ ...prev, [name]: value }))
  }

  function handleCategorySubmit(e) {
    e.preventDefault()
    setCategoryFormError('')
    const cleaned = {
      ...categoryForm,
      id: categoryForm.id.trim(),
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim()
    }
    if (!cleaned.name || !cleaned.department) {
      setCategoryFormError('Category name and responsible department are required.')
      return
    }
    const duplicate = complaintCategories.some(c =>
      c.name.toLowerCase() === cleaned.name.toLowerCase() && c.id !== editingCategoryId
    )
    if (duplicate) {
      setCategoryFormError('A category with this name already exists.')
      return
    }
    if (editingCategoryId) {
      setComplaintCategories(prev => prev.map(c => c.id === editingCategoryId ? cleaned : c))
      setCategoryMessage('Complaint category updated successfully.')
    } else {
      setComplaintCategories(prev => [...prev, cleaned])
      setCategoryMessage('New complaint category added successfully.')
    }
    setShowCategoryForm(false)
    setCategoryForm(emptyCategoryForm)
    setEditingCategoryId(null)
  }

  function toggleCategoryStatus(category) {
    const nextStatus = category.status === 'Active' ? 'Inactive' : 'Active'
    setComplaintCategories(prev => prev.map(c => c.id === category.id ? { ...c, status: nextStatus } : c))
    setCategoryMessage(`${category.name} changed to ${nextStatus}.`)
  }

  function deleteCategory(category) {
    if (!window.confirm(`Delete category "${category.name}"?`)) return
    setComplaintCategories(prev => prev.filter(c => c.id !== category.id))
    setCategoryMessage(`${category.name} deleted successfully.`)
  }

  const filteredCategories = complaintCategories.filter(category => {
    const q = categorySearch.trim().toLowerCase()
    const matchesSearch = !q || [category.id, category.name, category.department, category.description]
      .some(value => String(value || '').toLowerCase().includes(q))
    return matchesSearch &&
      (categoryDepartmentFilter === 'All' || category.department === categoryDepartmentFilter) &&
      (categoryStatusFilter === 'All' || category.status === categoryStatusFilter)
  })

  // STAFF MANAGEMENT FUNCTIONS
  function openAddStaff() {
    setEditingStaffId(null)
    setStaffForm({ ...emptyStaffForm, id: `STF-${String(Math.max(0, ...staffMembers.map(s => Number(s.id.replace('STF-', '')) || 0)) + 1).padStart(3, '0')}` })
    setStaffFormError('')
    setStaffMessage('')
    setShowStaffForm(true)
  }

  function openEditStaff(staff) {
    setEditingStaffId(staff.id)
    setStaffForm({ ...staff })
    setStaffFormError('')
    setStaffMessage('')
    setShowStaffForm(true)
  }

  function handleStaffFormChange(e) {
    const { name, value } = e.target
    setStaffForm(prev => ({ ...prev, [name]: value }))
  }

  function handleStaffSubmit(e) {
    e.preventDefault()
    setStaffFormError('')
    setStaffMessage('')
    const cleaned = {
      ...staffForm,
      id: staffForm.id.trim(),
      name: staffForm.name.trim(),
      designation: staffForm.designation.trim(),
      email: staffForm.email.trim(),
      phone: staffForm.phone.trim()
    }

    if (!cleaned.id || !cleaned.name || !cleaned.designation || !cleaned.department || !cleaned.email) {
      setStaffFormError('Please complete all required fields.')
      return
    }

    const duplicate = staffMembers.some(member =>
      member.id.toLowerCase() === cleaned.id.toLowerCase() && member.id !== editingStaffId
    )
    if (duplicate) {
      setStaffFormError('This Staff ID already exists.')
      return
    }

    if (editingStaffId) {
      setStaffMembers(prev => prev.map(member => member.id === editingStaffId ? cleaned : member))
      setStaffMessage('Staff record updated successfully.')
    } else {
      setStaffMembers(prev => [...prev, cleaned])
      setStaffMessage('New staff member added successfully.')
    }
    setShowStaffForm(false)
    setStaffForm(emptyStaffForm)
    setEditingStaffId(null)
  }

  function toggleStaffStatus(staff) {
    const nextStatus = staff.status === 'Active' ? 'Inactive' : 'Active'
    setStaffMembers(prev => prev.map(member => member.id === staff.id ? { ...member, status: nextStatus } : member))
    setStaffMessage(`${staff.name}'s status changed to ${nextStatus}.`)
  }

  function deleteStaff(staff) {
    if (!window.confirm(`Are you sure you want to delete ${staff.name} (${staff.id})?`)) return
    setStaffMembers(prev => prev.filter(member => member.id !== staff.id))
    setStaffMessage(`${staff.name} was deleted successfully.`)
  }

  const filteredStaff = staffMembers.filter(staff => {
    const q = staffSearch.trim().toLowerCase()
    const matchesSearch = !q || [staff.id, staff.name, staff.designation, staff.department, staff.email, staff.phone]
      .some(value => String(value || '').toLowerCase().includes(q))
    return matchesSearch &&
      (staffDepartmentFilter === 'All' || staff.department === staffDepartmentFilter) &&
      (staffStatusFilter === 'All' || staff.status === staffStatusFilter)
  })

  // COMPLAINT FUNCTIONS
  async function handleComplaintSubmit(e) {
    e.preventDefault()
    setFormMessage('')

    if (!title.trim() || !department || !category || !description.trim()) {
      setFormMessage('Please complete all required complaint fields.')
      return
    }

    const token = localStorage.getItem('uohToken')
    if (!token) {
      setFormMessage('Your session has expired. Please log in again.')
      return
    }

    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('department', department)
      formData.append('category', category)
      formData.append('description', description.trim())
      if (attachment) formData.append('attachment', attachment)

      const responseData = await apiRequest('/complaints', {
        method: 'POST',
        token,
        body: formData
      })

      if (responseData.complaint) {
        const savedComplaint = mapComplaintFromApi(responseData.complaint)
        setComplaints(prev => [savedComplaint, ...prev.filter(item => item.id !== savedComplaint.id)])
        setFormMessage(`Your complaint ${savedComplaint.id} has been submitted successfully!`)
      } else {
        setFormMessage(responseData.message || 'Complaint submitted successfully.')
      }

      setTitle('')
      setDepartment('')
      setCategory('')
      setDescription('')
      setAttachment(null)
      setCurrentPage('myComplaints')
    } catch (error) {
      setFormMessage(error.message || 'Unable to submit complaint. Please try again.')
    }
  }

  function updateComplaint(id, field, value) {
    setComplaints(prev => prev.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ))
  }

  function openAssignment(complaint) {
    setSelectedComplaintId(complaint.id)
    setAssignmentDepartment(complaint.assignedDepartment || complaint.department)
    setAssignedStaff(complaint.assignedTo || '')
    setAssignmentPriority(complaint.priority || 'Medium')
    setAssignmentMessage('')
  }

  async function handleAssignComplaint(e) {
    e.preventDefault()
    if (!selectedComplaintId || !assignmentDepartment || !assignedStaff) {
      setAssignmentMessage('Please select a complaint, department and staff member.')
      return
    }
    const token = localStorage.getItem('uohToken')
    const selectedStaff = staffMembers.find(member => String(member.id || member.universityId) === String(assignedStaff))
    const staffUniversityId = selectedStaff?.universityId || selectedStaff?.id
    if (!token || !staffUniversityId) {
      setAssignmentMessage('Please select a valid staff account from the database.')
      return
    }
    try {
      const result = await apiRequest(`/complaints/${encodeURIComponent(selectedComplaintId)}/assign`, {
        method: 'PUT', token, body: { staffId: staffUniversityId }
      })
      if (result.complaint) {
        const updated = mapComplaintFromApi(result.complaint)
        setComplaints(prev => prev.map(item => item.id === selectedComplaintId ? updated : item))
      }
      setAssignmentMessage(result.message || `Complaint ${selectedComplaintId} assigned successfully.`)
      setSelectedComplaintId('')
      setAssignmentDepartment('')
      setAssignedStaff('')
      setAssignmentPriority('Medium')
    } catch (error) {
      setAssignmentMessage(error.message || 'Unable to assign complaint.')
    }
  }


  async function saveStaffComplaintUpdate() {
    const token = localStorage.getItem('uohToken')
    if (!token || !staffDetailComplaint) return
    try {
      const result = await apiRequest(`/complaints/${encodeURIComponent(staffDetailComplaint.id)}/status`, {
        method: 'PUT', token,
        body: { status: staffDetailComplaint.status, remarks: staffRemarkDraft }
      })
      const updated = result.complaint ? mapComplaintFromApi(result.complaint) : { ...staffDetailComplaint, staffRemark: staffRemarkDraft }
      setComplaints(prev => prev.map(item => item.id === updated.id ? updated : item))
      setStaffDetailComplaint(null)
      setStaffProfileMessage(result.message || 'Complaint status updated successfully.')
    } catch (error) {
      setStaffProfileMessage(error.message || 'Unable to update complaint status.')
    }
  }

  const filteredAllComplaints = visibleComplaints.filter(c => {
    const q = allSearch.trim().toLowerCase()
    const matchesSearch = !q || [c.id, c.studentId, c.title, c.department, c.category, c.assignedTo]
      .some(value => String(value || '').toLowerCase().includes(q))
    return matchesSearch &&
      (allStatusFilter === 'All' || c.status === allStatusFilter) &&
      (allDepartmentFilter === 'All' || c.department === allDepartmentFilter)
  })

  const filteredManageComplaints = complaints.filter(c => {
    const q = manageSearch.trim().toLowerCase()
    const matchesSearch = !q || [c.id, c.studentId, c.title, c.department, c.assignedTo]
      .some(value => String(value || '').toLowerCase().includes(q))
    return matchesSearch &&
      (manageStatusFilter === 'All' || c.status === manageStatusFilter) &&
      (managePriorityFilter === 'All' || (c.priority || 'Medium') === managePriorityFilter)
  })

  function exportAllComplaints() {
    const columns = ['Ticket ID', 'Student ID', 'Title', 'Department', 'Category', 'Date', 'Status', 'Priority', 'Assigned Staff']
    const rows = filteredAllComplaints.map(c => [c.id, c.studentId, c.title, c.department, c.category, c.date, c.status, c.priority || 'Medium', c.assignedTo || 'Not Assigned'])
    const csv = [columns, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'UOH_All_Complaints.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  // COMPLAINT TABLE (STUDENT VIEW / DASHBOARD PREVIEW)
  function renderComplaintsTable(list) {
    if (!list.length) {
      return (
        <div className="empty-complaints">
          <h3>No Complaints Found</h3>
          <p>
            {userRole === 'Admin'
              ? 'There are no complaints available.'
              : 'You have not submitted any complaints yet.'}
          </p>
          {userRole === 'Student' && (
            <button onClick={() => openPage('form')}>
              + Submit Your First Complaint
            </button>
          )}
        </div>
      )
    }

    return (
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              {userRole === 'Admin' && <th>Student ID</th>}
              <th>Subject</th>
              <th>Department</th>
              <th>Date</th>
              <th>Status</th>
              {userRole === 'Admin' && <th>Assigned Staff</th>}
            </tr>
          </thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id}>
                <td>#{c.id}</td>
                {userRole === 'Admin' && <td>{c.studentId}</td>}
                <td>{c.title}</td>
                <td>{c.department}</td>
                <td>{c.date}</td>
                <td>
                  <span className={`status ${
                    c.status === 'Pending' ? 'pending' :
                    c.status === 'Resolved' ? 'resolved' : 'progress'
                  }`}>
                    {c.status}
                  </span>
                </td>
                {userRole === 'Admin' && (
                  <td>{c.assignedTo || 'Not Assigned'}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="university-logo">UOH</div>
          <h1>University of Haripur</h1>
          <p className="subtitle">
            Student Service & Complaint Management System
          </p>

          <div className="welcome">
            <h2>Welcome Back!</h2>
            <p>Login to access your portal</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Select Role</label>
            <select
              value={userRole}
              onChange={e => setUserRole(e.target.value)}
              required
            >
              <option value="Student">Student</option>
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </select>

            <label>{userRole === 'Admin' ? 'Admin ID' : userRole === 'Staff' ? 'Staff ID' : 'Student ID'}</label>
            <input
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              placeholder={userRole === 'Admin' ? 'Enter Admin ID' : userRole === 'Staff' ? 'Enter Staff ID (e.g. STF-001)' : 'Enter Student ID'}
              required
            />

            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="password-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <div className="forgot">
              <a
                href="#forgot"
                onClick={e => {
  e.preventDefault()
  setMessage('')
  setForgotUniversityId(studentId.trim().toUpperCase())
  setForgotStep(1)
  setForgotMessage('')
  setShowForgotPassword(true)
}}
              >
                Forgot Password?
              </a>
            </div>

            <button type="submit">Sign In</button>
          </form>

          {message && <p className="login-message">{message}</p>}
                    {showForgotPassword && (
            <div style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.65)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 9999,
              padding: '20px'
            }}>
              <div className="forgot-password-modal" style={{
                background: '#fff',
                padding: '30px',
                borderRadius: '12px',
                width: '100%',
                maxWidth: '420px',
                position: 'relative',
                color: '#222'
              }}>
                <button
                  type="button"
                  onClick={closeForgotPassword}
                  style={{
                    position: 'absolute',
                    right: '15px',
                    top: '12px',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '22px',
                    cursor: 'pointer'
                  }}
                >
                  ×
                </button>

                <h2 style={{ marginBottom: '8px' }}>Reset Password</h2>

                {forgotStep === 1 && (
                  <form onSubmit={handleSendOTP}>
                    <p>Enter your University ID to receive an OTP on your registered email.</p>
                    <input
                      type="text"
                      value={forgotUniversityId}
                      onChange={e => setForgotUniversityId(e.target.value)}
                      placeholder="University ID"
                      required
                      style={{ width: '100%', padding: '12px', margin: '12px 0' }}
                    />
                    <button type="submit" disabled={forgotLoading}>
                      {forgotLoading ? 'Sending...' : 'Send OTP'}
                    </button>
                  </form>
                )}

                {forgotStep === 2 && (
                  <form onSubmit={handleVerifyOTP}>
                    <p>Enter the 6-digit OTP sent to your registered email.</p>
                    <input
                      type="text"
                      value={forgotOTP}
                      onChange={e => setForgotOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter OTP"
                      maxLength={6}
                      required
                      style={{ width: '100%', padding: '12px', margin: '12px 0' }}
                    />
                    <button type="submit" disabled={forgotLoading}>
                      {forgotLoading ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </form>
                )}

                {forgotStep === 3 && (
                  <form onSubmit={handleResetPassword}>
                    <p>Enter your new password. Minimum 8 characters.</p>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="New Password"
                      minLength={8}
                      required
                      style={{ width: '100%', padding: '12px', margin: '12px 0' }}
                    />
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={e => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm New Password"
                      minLength={8}
                      required
                      style={{ width: '100%', padding: '12px', margin: '12px 0' }}
                    />
                    <button type="submit" disabled={forgotLoading}>
                      {forgotLoading ? 'Updating...' : 'Reset Password'}
                    </button>
                  </form>
                )}

                {forgotStep === 4 && (
                  <div>
                    <p>Password reset successfully. You can now log in with your new password.</p>
                    <button type="button" onClick={closeForgotPassword}>
                      Back to Login
                    </button>
                  </div>
                )}

                {forgotMessage && (
                  <p role="status" style={{ marginTop: '15px', color: /successfully|sent to|verified/i.test(forgotMessage) ? '#176b3a' : '#c0392b' }}>
                    {forgotMessage}
                  </p>
                )}
              </div>
            </div>
          )}

          <p className="footer">
            © 2026 University of Haripur. All Rights Reserved.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="side-brand">
          <div className="side-logo">UOH</div>
          <div>
            <h2>UOH Portal</h2>
            <p className="side-subtitle">{userRole} Panel</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {userRole === 'Admin' ? (
            adminMenu.map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={currentPage === item.id ? 'active' : ''}
                onClick={e => {
                  e.preventDefault()
                  openPage(item.id)
                }}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))
          ) : userRole === 'Staff' ? (
            <>
              {[
                { id: 'dashboard', label: 'Dashboard', icon: '▦' },
                { id: 'staffAssigned', label: 'Assigned Complaints', icon: '▤' },
                { id: 'staffNotifications', label: 'Notifications', icon: '♢' },
                { id: 'staffProfile', label: 'My Profile', icon: '♙' }
              ].map(item => (
                <a key={item.id} href={`#${item.id}`} className={currentPage === item.id ? 'active' : ''}
                  onClick={e => { e.preventDefault(); openPage(item.id) }}>
                  <span className="nav-icon">{item.icon}</span>{item.label}
                  {item.id === 'staffNotifications' && notifications.filter(n => (n.audience === 'All Users' || n.audience === 'Staff') && !n.read).length > 0 &&
                    <span className="student-nav-count">{notifications.filter(n => (n.audience === 'All Users' || n.audience === 'Staff') && !n.read).length}</span>}
                </a>
              ))}
            </>
          ) : (
            <>
              <a
                href="#dashboard"
                className={currentPage === 'dashboard' ? 'active' : ''}
                onClick={e => { e.preventDefault(); openPage('dashboard') }}
              >
                <span className="nav-icon">▦</span>
                Dashboard
              </a>
              <a
                href="#myComplaints"
                className={currentPage === 'myComplaints' ? 'active' : ''}
                onClick={e => { e.preventDefault(); openPage('myComplaints') }}
              >
                <span className="nav-icon">▤</span>
                My Complaints
              </a>
              <a
                href="#form"
                className={currentPage === 'form' ? 'active' : ''}
                onClick={e => { e.preventDefault(); openPage('form') }}
              >
                <span className="nav-icon">＋</span>
                Submit Complaint
              </a>
              <a
                href="#studentNotifications"
                className={currentPage === 'studentNotifications' ? 'active' : ''}
                onClick={e => { e.preventDefault(); openPage('studentNotifications') }}
              >
                <span className="nav-icon">♢</span>
                Notifications
                {notifications.filter(item => (item.audience === 'All Users' || item.audience === 'Students') && !item.read).length > 0 && (
                  <span className="student-nav-count">{notifications.filter(item => (item.audience === 'All Users' || item.audience === 'Students') && !item.read).length}</span>
                )}
              </a>
              <a
                href="#studentProfile"
                className={currentPage === 'studentProfile' ? 'active' : ''}
                onClick={e => { e.preventDefault(); openStudentProfile() }}
              >
                <span className="nav-icon">♙</span>
                My Profile
              </a>
            </>
          )}
        </nav>

        <button className="logout" onClick={handleLogout}>
          <span className="nav-icon">↪</span>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <h2>{userRole === 'Admin' ? 'Admin Portal' : userRole === 'Staff' ? 'Staff Portal' : 'Student Portal'}</h2>
            <p>University of Haripur</p>
          </div>
          <div className="student-info">
            <span className="avatar">{userRole === 'Admin' ? 'A' : userRole === 'Staff' ? 'ST' : 'S'}</span>
            <div>
              <strong>{userRole}</strong>
              <small>{studentId}</small>
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        {currentPage === 'dashboard' && userRole !== 'Staff' && (
          <>
            <section className="dashboard-welcome">
              <h1>Welcome Back, {userRole}!</h1>
              <p>
                {userRole === 'Admin'
                  ? 'Manage and monitor all university complaints.'
                  : 'Manage your complaints and track their progress.'}
              </p>
            </section>

            <section className={`stats ${userRole === 'Admin' ? 'admin-stats' : 'student-stats'}`}>
              <div className="stat-card">
                <span>Total Complaints</span>
                <h2>{visibleComplaints.length}</h2>
              </div>
              <div className="stat-card">
                <span>Pending Complaints</span>
                <h2>{visibleComplaints.filter(c => c.status === 'Pending').length}</h2>
              </div>
              <div className="stat-card">
                <span>In Progress</span>
                <h2>{visibleComplaints.filter(c => c.status === 'In Progress').length}</h2>
              </div>
              <div className="stat-card">
                <span>Resolved Complaints</span>
                <h2>{visibleComplaints.filter(c => c.status === 'Resolved').length}</h2>
              </div>

              {userRole === 'Admin' && (
                <>
                  <div className="stat-card">
                    <span>Total Students</span>
                    <h2>{students.length}</h2>
                  </div>
                  <div className="stat-card">
                    <span>Total Departments</span>
                    <h2>{departments.length}</h2>
                  </div>
                </>
              )}
            </section>

            <section className="complaints-section">
              <div className="section-heading">
                <h2>{userRole === 'Admin' ? 'Recent Complaints' : userRole === 'Staff' ? 'My Assigned Complaints' : 'My Recent Complaints'}</h2>
                <button onClick={() => openPage(userRole === 'Admin' ? 'allComplaints' : userRole === 'Staff' ? 'staffAssigned' : 'myComplaints')}>
                  View All
                </button>
              </div>
              {renderComplaintsTable(visibleComplaints.slice(0, 3))}
            </section>
          </>
        )}

        {/* ALL COMPLAINTS: READ-ONLY UNIVERSITY-WIDE REGISTER */}
        {currentPage === 'allComplaints' && userRole === 'Admin' && (
          <section className="complaints-section page-section complaints-workspace all-complaints-page">
            <div className="section-heading">
              <div>
                <h2>All Complaints</h2>
                <p>University-wide complaint register. Review records and export the filtered list.</p>
              </div>
              <button className="complaint-export-btn" onClick={exportAllComplaints}>Export CSV</button>
            </div>

            <div className="complaint-summary-grid">
              <div className="complaint-summary-card"><span>Total Complaints</span><strong>{complaints.length}</strong></div>
              <div className="complaint-summary-card"><span>Pending</span><strong>{complaints.filter(c => c.status === 'Pending').length}</strong></div>
              <div className="complaint-summary-card"><span>In Progress</span><strong>{complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length}</strong></div>
              <div className="complaint-summary-card"><span>Resolved</span><strong>{complaints.filter(c => c.status === 'Resolved').length}</strong></div>
            </div>

            <div className="complaint-filter-bar">
              <input value={allSearch} onChange={e => setAllSearch(e.target.value)} placeholder="Search ticket, student, subject or staff..." />
              <select value={allStatusFilter} onChange={e => setAllStatusFilter(e.target.value)}>
                <option value="All">All statuses</option><option>Pending</option><option>Assigned</option><option>In Progress</option><option>Resolved</option>
              </select>
              <select value={allDepartmentFilter} onChange={e => setAllDepartmentFilter(e.target.value)}>
                <option value="All">All departments</option>{departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="table-wrapper">
              <table className="all-complaints-table">
                <thead><tr><th>Ticket ID</th><th>Student ID</th><th>Subject</th><th>Department</th><th>Date</th><th>Status</th><th>Priority</th><th>Assigned Staff</th></tr></thead>
                <tbody>
                  {filteredAllComplaints.map(c => <tr key={c.id}>
                    <td>#{c.id}</td><td>{c.studentId}</td><td>{c.title}</td><td>{c.department}</td><td>{c.date}</td>
                    <td><span className={`status ${c.status === 'Pending' ? 'pending' : c.status === 'Resolved' ? 'resolved' : 'progress'}`}>{c.status}</span></td>
                    <td>{c.priority || 'Medium'}</td><td>{c.assignedTo || 'Not Assigned'}</td>
                  </tr>)}
                  {!filteredAllComplaints.length && <tr><td colSpan="8" className="complaints-no-results">No complaints match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="complaint-results-count">Showing {filteredAllComplaints.length} of {complaints.length} complaints</p>
          </section>
        )}

        {/* MANAGE COMPLAINTS: ACTION QUEUE WITH EDITABLE STATUS / PRIORITY */}
        {currentPage === 'manageComplaints' && userRole === 'Admin' && (
          <section className="complaints-section page-section complaints-workspace manage-complaints-page">
            <div className="section-heading">
              <div><h2>Manage Complaints</h2><p>Work on complaints, update their progress and review individual details.</p></div>
              <span className="complaint-queue-count">{complaints.filter(c => c.status !== 'Resolved').length} Active Cases</span>
            </div>
            {complaintNotice && <p className="complaint-action-notice">{complaintNotice}</p>}
            <div className="complaint-filter-bar">
              <input value={manageSearch} onChange={e => setManageSearch(e.target.value)} placeholder="Find a complaint to manage..." />
              <select value={manageStatusFilter} onChange={e => setManageStatusFilter(e.target.value)}>
                <option value="All">All statuses</option><option>Pending</option><option>Assigned</option><option>In Progress</option><option>Resolved</option>
              </select>
              <select value={managePriorityFilter} onChange={e => setManagePriorityFilter(e.target.value)}>
                <option value="All">All priorities</option><option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div className="table-wrapper">
              <table className="manage-complaints-table">
                <thead><tr><th>Ticket / Subject</th><th>Student</th><th>Department</th><th>Priority</th><th>Update Status</th><th>Assigned To</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredManageComplaints.map(c => <tr key={c.id}>
                    <td><strong>#{c.id}</strong><br /><span>{c.title}</span></td>
                    <td>{c.studentId}</td><td>{c.department}</td>
                    <td><select aria-label={`Priority for ${c.id}`} value={c.priority || 'Medium'} onChange={e => { updateComplaint(c.id, 'priority', e.target.value); setComplaintNotice(`Priority updated for ${c.id}.`) }}>
                      <option>High</option><option>Medium</option><option>Low</option>
                    </select></td>
                    <td><select aria-label={`Status for ${c.id}`} value={c.status} onChange={e => { updateComplaint(c.id, 'status', e.target.value); setComplaintNotice(`Status updated for ${c.id}.`) }}>
                      <option>Pending</option><option>Assigned</option><option>In Progress</option><option>Resolved</option>
                    </select></td>
                    <td>{c.assignedTo || 'Not Assigned'}</td>
                    <td className="complaint-row-actions"><button type="button" onClick={() => setViewComplaint(c)}>View</button><button type="button" onClick={() => { openAssignment(c); openPage('assignComplaints') }}>Assign</button></td>
                  </tr>)}
                  {!filteredManageComplaints.length && <tr><td colSpan="7" className="complaints-no-results">No complaints match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
            {viewComplaint && (
              <div className="complaint-detail-overlay" role="dialog" aria-modal="true" aria-label="Complaint details">
                <div className="complaint-detail-panel">
                  <button type="button" className="complaint-detail-close" onClick={() => setViewComplaint(null)}>×</button>
                  <h3>Complaint Details</h3><p className="complaint-detail-id">{viewComplaint.id}</p>
                  <dl><dt>Subject</dt><dd>{viewComplaint.title}</dd><dt>Student ID</dt><dd>{viewComplaint.studentId}</dd><dt>Department</dt><dd>{viewComplaint.department}</dd><dt>Category</dt><dd>{viewComplaint.category || '—'}</dd><dt>Date</dt><dd>{viewComplaint.date}</dd><dt>Description</dt><dd>{viewComplaint.description || 'No description provided.'}</dd><dt>Status</dt><dd>{viewComplaint.status}</dd><dt>Priority</dt><dd>{viewComplaint.priority || 'Medium'}</dd><dt>Assigned Staff</dt><dd>{viewComplaint.assignedTo || 'Not Assigned'}</dd></dl>
                  <button type="button" onClick={() => setViewComplaint(null)}>Close</button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* STUDENT COMPLAINTS */}

        {userRole === 'Staff' && currentPage === 'dashboard' && (
          <section className="staff-workspace">
            <div className="module-heading">
              <div><h1>Welcome Back, {currentStaff.name}!</h1><p>Here is an overview of complaints assigned to your department.</p></div>
              <span className="module-tag">Staff Dashboard</span>
            </div>
            <div className="staff-stat-grid">
              <article><span className="staff-stat-icon">▤</span><small>Assigned Complaints</small><strong>{staffComplaints.length}</strong></article>
              <article><span className="staff-stat-icon pending">◷</span><small>Pending</small><strong>{staffComplaints.filter(c => c.status === 'Pending').length}</strong></article>
              <article><span className="staff-stat-icon progress">↻</span><small>In Progress</small><strong>{staffComplaints.filter(c => c.status === 'In Progress').length}</strong></article>
              <article><span className="staff-stat-icon resolved">✓</span><small>Resolved</small><strong>{staffComplaints.filter(c => c.status === 'Resolved').length}</strong></article>
            </div>
            <article className="staff-panel">
              <div className="staff-panel-heading"><div><h2>Recent Assigned Complaints</h2><p>Complaints assigned to {currentStaff.name}</p></div>
                <button className="staff-primary-btn" onClick={() => openPage('staffAssigned')}>View All</button></div>
              {staffComplaints.length ? <div className="staff-complaint-list">{staffComplaints.slice(0,5).map(c => (
                <div className="staff-complaint-row" key={c.id}><div><strong>{c.title}</strong><small>{c.id} · {c.department} · {c.date}</small></div><span className={`staff-status ${c.status.toLowerCase().replace(' ','-')}`}>{c.status}</span><button onClick={() => {setStaffDetailComplaint(c); openPage('staffAssigned')}}>View</button></div>
              ))}</div> : <div className="staff-empty"><span>▤</span><h3>No complaints assigned yet</h3><p>When the administrator assigns a complaint to you or your department, it will appear here.</p></div>}
            </article>
          </section>
        )}

        {userRole === 'Staff' && currentPage === 'staffAssigned' && (
          <section className="staff-workspace">
            <div className="module-heading"><div><h1>Assigned Complaints</h1><p>Review and manage complaints assigned to your account or department.</p></div><span className="module-tag">Staff Module</span></div>
            <div className="staff-filter-row">
              <input value={staffComplaintSearch} onChange={e=>setStaffComplaintSearch(e.target.value)} placeholder="Search complaint ID, title, student..." />
              <select value={staffComplaintStatus} onChange={e=>setStaffComplaintStatus(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Resolved</option></select>
            </div>
            <article className="staff-panel">
              <div className="staff-panel-heading"><div><h2>Complaint Records</h2><p>{filteredStaffComplaints.length} complaints found</p></div></div>
              {filteredStaffComplaints.length ? <div className="staff-table-scroll"><table className="staff-table"><thead><tr><th>Complaint ID</th><th>Title</th><th>Student ID</th><th>Department</th><th>Date</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead><tbody>
                {filteredStaffComplaints.map(c=><tr key={c.id}><td>{c.id}</td><td>{c.title}</td><td>{c.studentId}</td><td>{c.department}</td><td>{c.date}</td><td>{c.priority}</td><td><span className={`staff-status ${c.status.toLowerCase().replace(' ','-')}`}>{c.status}</span></td><td><button className="staff-link-btn" onClick={()=>{setStaffDetailComplaint(c);setStaffRemarkDraft(c.staffRemark || '')}}>View / Update</button></td></tr>)}
              </tbody></table></div> : <div className="staff-empty"><span>▤</span><h3>No assigned complaints</h3><p>There are currently no complaints assigned to your account or department.</p></div>}
            </article>
            {staffDetailComplaint && (
              <div className="staff-modal-backdrop" onClick={()=>setStaffDetailComplaint(null)}>
                <section className="staff-detail-modal" onClick={e=>e.stopPropagation()}>
                  <div className="staff-panel-heading"><div><h2>Complaint Details</h2><p>{staffDetailComplaint.id}</p></div><button onClick={()=>setStaffDetailComplaint(null)}>×</button></div>
                  <div className="staff-detail-grid">
                    <div><small>Title</small><strong>{staffDetailComplaint.title}</strong></div><div><small>Student ID</small><strong>{staffDetailComplaint.studentId}</strong></div>
                    <div><small>Department</small><strong>{staffDetailComplaint.department}</strong></div><div><small>Category</small><strong>{staffDetailComplaint.category}</strong></div>
                    <div className="wide"><small>Description</small><p>{staffDetailComplaint.description}</p></div>
                    <div><small>Priority</small><strong>{staffDetailComplaint.priority}</strong></div><div><small>Current Status</small><strong>{staffDetailComplaint.status}</strong></div>
                  </div>
                  <label className="staff-form-label">Update Status</label>
                  <select value={staffDetailComplaint.status} onChange={e=>setStaffDetailComplaint({...staffDetailComplaint,status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Resolved</option></select>
                  <label className="staff-form-label">Staff Remarks</label>
                  <textarea value={staffRemarkDraft} onChange={e=>setStaffRemarkDraft(e.target.value)} placeholder="Add an update or resolution note..." rows="3" />
                  <div className="staff-modal-actions"><button className="staff-secondary-btn" onClick={()=>setStaffDetailComplaint(null)}>Cancel</button><button className="staff-primary-btn" onClick={saveStaffComplaintUpdate}>Save Update</button></div>
                </section>
              </div>
            )}
          </section>
        )}

        {userRole === 'Staff' && currentPage === 'staffNotifications' && (
          <section className="staff-workspace"><div className="module-heading"><div><h1>Notifications</h1><p>Announcements and updates for staff members.</p></div><span className="module-tag">Staff Module</span></div>
            <div className="staff-panel">
              {notifications.filter(n=>n.audience==='All Users'||n.audience==='Staff').map(n=><div className="staff-notice-row" key={n.id}><div><strong>{n.title}</strong><p>{n.message}</p><small>{n.date} · {n.type}</small></div><button onClick={()=>setNotifications(prev=>prev.map(x=>x.id===n.id?{...x,read:true}:x))}>{n.read?'Read':'Mark as Read'}</button></div>)}
            </div>
          </section>
        )}

        {userRole === 'Staff' && currentPage === 'staffProfile' && (
          <section className="staff-workspace"><div className="module-heading"><div><h1>My Profile</h1><p>View your staff account information.</p></div><span className="module-tag">Staff Module</span></div>
            <article className="staff-panel staff-profile-card"><div className="staff-profile-avatar">{currentStaff.name.charAt(0)}</div><div className="staff-profile-grid">
              <div><small>Full Name</small><strong>{currentStaff.name}</strong></div><div><small>Staff ID</small><strong>{currentStaff.id}</strong></div><div><small>Designation</small><strong>{currentStaff.designation}</strong></div><div><small>Department</small><strong>{currentStaff.department || 'Not specified'}</strong></div><div><small>Email</small><strong>{currentStaff.email || '—'}</strong></div><div><small>Phone</small><strong>{currentStaff.phone || '—'}</strong></div><div><small>Account Status</small><strong>{currentStaff.status}</strong></div>
            </div></article>
          </section>
        )}

        {currentPage === 'myComplaints' && userRole === 'Student' && (
          <section className="complaints-section page-section">
            <div className="section-heading"><div><h2>My Complaints</h2><p>View and track your submitted complaints.</p></div><button onClick={() => openPage('form')}>+ Submit Complaint</button></div>
            {formMessage && <p className="success-message">{formMessage}</p>}
            {renderComplaintsTable(visibleComplaints)}
          </section>
        )}

        {/* STUDENT COMPLAINT FORM */}
        {currentPage === 'form' && userRole === 'Student' && (
          <section className="complaint-form-section">
            <h1>Submit a Complaint</h1>
            <p className="form-intro">Please provide the details of your problem below.</p>

            <form className="complaint-form" onSubmit={handleComplaintSubmit}>
              <label>Complaint Title</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Enter complaint title"
                required
              />

              <label>Department</label>
              <select value={department} onChange={e => setDepartment(e.target.value)} required>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>

              <label>Complaint Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} required>
                <option value="">Select Category</option>
                <option>Technical Issue</option>
                <option>Facilities</option>
                <option>Academic Issue</option>
                <option>Administrative Issue</option>
                <option>Other</option>
              </select>

              <label>Complaint Description</label>
              <textarea
                rows="5"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe your problem in detail..."
                required
              />

              <label>Attach Image or PDF (Optional)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={e => setAttachment(e.target.files[0])}
              />
              {attachment && <p className="file-name">Selected file: {attachment.name}</p>}

              <div className="form-buttons">
                <button type="button" className="cancel-btn" onClick={() => openPage('dashboard')}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">Submit Complaint</button>
              </div>
            </form>
          </section>
        )}

        {/* STUDENT NOTIFICATIONS */}
        {currentPage === 'studentNotifications' && userRole === 'Student' && (
          <section className="student-extra-page">
            <div className="student-extra-heading">
              <div><h1>Notifications</h1><p>Announcements and updates relevant to your student account.</p></div>
              <span className="student-extra-pill">Student Centre</span>
            </div>
            <div className="student-notification-stats">
              <div><small>Total Notifications</small><strong>{notifications.filter(item => item.audience === 'All Users' || item.audience === 'Students').length}</strong></div>
              <div><small>Unread</small><strong>{notifications.filter(item => (item.audience === 'All Users' || item.audience === 'Students') && !item.read).length}</strong></div>
              <div><small>Read</small><strong>{notifications.filter(item => (item.audience === 'All Users' || item.audience === 'Students') && item.read).length}</strong></div>
            </div>
            <div className="student-notification-toolbar">
              <input value={studentNotificationSearch} onChange={e => setStudentNotificationSearch(e.target.value)} placeholder="Search notifications..." />
              <select value={studentNotificationFilter} onChange={e => setStudentNotificationFilter(e.target.value)}>
                <option value="All">All Notifications</option><option value="Unread">Unread</option><option value="Read">Read</option>
              </select>
              <button type="button" onClick={() => setNotifications(prev => prev.map(item =>
                item.audience === 'All Users' || item.audience === 'Students' ? { ...item, read: true } : item
              ))}>Mark All as Read</button>
            </div>
            <div className="student-notification-list">
              {studentNotifications.length ? studentNotifications.map(item => (
                <article className={`student-notification-card ${item.read ? 'is-read' : 'is-unread'}`} key={item.id}>
                  <span className={`student-notification-symbol ${item.type.toLowerCase()}`}>{item.type === 'Urgent' ? '!' : 'i'}</span>
                  <div className="student-notification-content"><div className="student-notification-title-row"><h3>{item.title}</h3><span className={`student-notification-type ${item.type.toLowerCase()}`}>{item.type}</span></div><p>{item.message}</p><small>{item.date} · {item.id}</small></div>
                  <div className="student-notification-actions"><span className={item.read ? 'read-label' : 'unread-label'}>{item.read ? 'Read' : 'Unread'}</span>{!item.read && <button type="button" onClick={() => markNotificationRead(item.id)}>Mark as Read</button>}</div>
                </article>
              )) : <div className="student-extra-empty"><h3>No Notifications Found</h3><p>There are no notifications matching your selection.</p></div>}
            </div>
          </section>
        )}

        {/* STUDENT PROFILE */}
        {currentPage === 'studentProfile' && userRole === 'Student' && (
          <section className="student-extra-page student-profile-page">
            <div className="student-extra-heading"><div><h1>My Profile</h1><p>View your student information and update your contact details.</p></div><span className="student-extra-pill">Student Account</span></div>
            <div className="student-profile-summary"><span className="student-profile-avatar">{(currentStudent.name || 'S').charAt(0).toUpperCase()}</span><div><h2>{currentStudent.name}</h2><p>{currentStudent.id} · {currentStudent.department || 'Department not specified'}</p></div><span className="student-profile-status">{currentStudent.status || 'Active'}</span></div>
            <form className="student-profile-form" onSubmit={saveStudentProfile}>
              <div className="student-profile-grid">
                <label>Student ID<input value={currentStudent.id} readOnly /></label>
                <label>Department<input value={currentStudent.department || ''} readOnly /></label>
                <label>Full Name<input value={profileForm.name} onChange={e => setProfileForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Enter your full name" required /></label>
                <label>Email Address<input type="email" value={profileForm.email} onChange={e => setProfileForm(prev => ({ ...prev, email: e.target.value }))} placeholder="name@uoh.edu.pk" required /></label>
                <label>Phone Number<input type="tel" value={profileForm.phone} onChange={e => setProfileForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="03XXXXXXXXX" required /></label>
                <label>Account Status<input value={currentStudent.status || 'Active'} readOnly /></label>
              </div>
              {profileError && <p className="student-profile-error">{profileError}</p>}
              {profileMessage && <p className="student-profile-success">{profileMessage}</p>}
              <div className="student-profile-actions"><button type="button" className="student-profile-cancel" onClick={() => openPage('dashboard')}>Cancel</button><button type="submit" className="student-profile-save">Save Changes</button></div>
            </form>
          </section>
        )}

        {/* ASSIGN COMPLAINTS */}
        {userRole === 'Admin' && currentPage === 'assignComplaints' && (
          <section className="assign-page">
            <div className="assign-heading">
              <div>
                <h1>Assign Complaints</h1>
                <p>Assign student complaints to the relevant department and staff member.</p>
              </div>
              <span className="module-tag">Admin Module</span>
            </div>

            <div className="assignment-summary">
              <div className="assignment-stat">
                <span>Unassigned Complaints</span>
                <strong>{complaints.filter(c => !c.assignedTo && c.status !== 'Resolved').length}</strong>
              </div>
              <div className="assignment-stat">
                <span>Assigned Complaints</span>
                <strong>{complaints.filter(c => c.assignedTo).length}</strong>
              </div>
              <div className="assignment-stat">
                <span>Total Complaints</span>
                <strong>{complaints.length}</strong>
              </div>
            </div>

            <div className="assign-list-card">
              <div className="assign-list-heading">
                <h2>Complaint Assignment List</h2>
                <p>Select a complaint to assign it to a staff member.</p>
              </div>

              <div className="assignment-filters">
                <input
                  placeholder="Search Ticket ID or complaint title..."
                  value={assignmentSearch}
                  onChange={e => setAssignmentSearch(e.target.value)}
                />
                <select value={assignmentFilter} onChange={e => setAssignmentFilter(e.target.value)}>
                  <option value="Unassigned">Unassigned</option>
                  <option value="Assigned">Assigned</option>
                  <option value="All">All Complaints</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table className="assignment-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Department</th>
                      <th>Priority</th>
                      <th>Assigned Staff</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints
                      .filter(c => c.status !== 'Resolved')
                      .filter(c => assignmentFilter === 'All'
                        ? true
                        : assignmentFilter === 'Assigned'
                          ? Boolean(c.assignedTo)
                          : !c.assignedTo)
                      .filter(c => `${c.id} ${c.title}`.toLowerCase().includes(assignmentSearch.toLowerCase()))
                      .map(c => (
                        <tr key={c.id}>
                          <td>#{c.id}</td>
                          <td>{c.title}</td>
                          <td>{c.assignedDepartment || c.department}</td>
                          <td>
                            <span className={`priority priority-${(c.priority || 'Medium').toLowerCase()}`}>
                              {c.priority || 'Medium'}
                            </span>
                          </td>
                          <td>{c.assignedTo || 'Not Assigned'}</td>
                          <td>
                            <button className="assign-action-btn" onClick={() => openAssignment(c)}>
                              {c.assignedTo ? 'Reassign' : 'Assign'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="assignment-form-card">
              <div className="assign-list-heading">
                <h2>Assign Complaint to Staff</h2>
                <p>Choose a complaint, department, staff member and priority.</p>
              </div>

              <form className="assignment-form" onSubmit={handleAssignComplaint}>
                <div className="assignment-form-grid">
                  <div>
                    <label>Select Complaint</label>
                    <select
                      value={selectedComplaintId}
                      onChange={e => {
                        const selected = complaints.find(c => c.id === e.target.value)
                        setSelectedComplaintId(e.target.value)
                        setAssignmentDepartment(selected?.assignedDepartment || selected?.department || '')
                        setAssignedStaff(selected?.assignedTo || '')
                        setAssignmentPriority(selected?.priority || 'Medium')
                      }}
                      required
                    >
                      <option value="">Choose Ticket ID</option>
                      {complaints.filter(c => c.status !== 'Resolved').map(c => (
                        <option key={c.id} value={c.id}>{c.id} - {c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label>Select Department</label>
                    <select
                      value={assignmentDepartment}
                      onChange={e => {
                        setAssignmentDepartment(e.target.value)
                        setAssignedStaff('')
                      }}
                      required
                    >
                      <option value="">Choose Department</option>
                      {departments.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label>Assign Staff Member</label>
                    <select
                      value={assignedStaff}
                      onChange={e => setAssignedStaff(e.target.value)}
                      required
                      disabled={!assignmentDepartment}
                    >
                      <option value="">Choose Staff Member</option>
                      {staffMembers.filter(member => member.status === 'Active' && member.department === assignmentDepartment).map(member => (
                        <option key={member.universityId || member.id} value={member.universityId || member.id}>
                          {member.name} ({member.universityId || member.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label>Set Priority</label>
                    <select value={assignmentPriority} onChange={e => setAssignmentPriority(e.target.value)}>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                </div>

                {assignmentMessage && <p className="assignment-success">{assignmentMessage}</p>}

                <div className="assignment-form-actions">
                  <button
                    type="button"
                    className="assignment-cancel-btn"
                    onClick={() => {
                      setSelectedComplaintId('')
                      setAssignmentDepartment('')
                      setAssignedStaff('')
                      setAssignmentPriority('Medium')
                      setAssignmentMessage('')
                    }}
                  >
                    Clear Form
                  </button>
                  <button type="submit" className="assignment-save-btn">
                    Assign Complaint
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* MANAGE STUDENTS */}
        {userRole === 'Admin' && currentPage === 'manageStudents' && (
          <section className="students-page">
            <div className="students-page-heading">
              <div>
                <span className="students-eyebrow">ADMINISTRATION</span>
                <h1>Manage Students</h1>
                <p>Manage student records, academic departments and account status.</p>
              </div>
              <button className="add-student-btn" onClick={openAddStudent}>
                <span>＋</span> Add New Student
              </button>
            </div>

            <div className="student-summary">
              <div className="student-summary-card">
                <div className="student-summary-icon">♙</div>
                <div>
                  <span>Total Students</span>
                  <strong>{students.length}</strong>
                </div>
              </div>
              <div className="student-summary-card">
                <div className="student-summary-icon active-icon">✓</div>
                <div>
                  <span>Active Students</span>
                  <strong>{students.filter(s => s.status === 'Active').length}</strong>
                </div>
              </div>
              <div className="student-summary-card">
                <div className="student-summary-icon inactive-icon">−</div>
                <div>
                  <span>Inactive Students</span>
                  <strong>{students.filter(s => s.status === 'Inactive').length}</strong>
                </div>
              </div>
              <div className="student-summary-card">
                <div className="student-summary-icon department-icon">▥</div>
                <div>
                  <span>Departments</span>
                  <strong>{new Set(students.map(s => s.department)).size}</strong>
                </div>
              </div>
            </div>

            {studentMessage && (
              <div className="student-alert student-alert-success">
                <span>✓</span> {studentMessage}
                <button onClick={() => setStudentMessage('')}>×</button>
              </div>
            )}

            <div className="students-content-card">
              <div className="students-content-heading">
                <div>
                  <h2>Student Directory</h2>
                  <p>View, search and manage registered university students.</p>
                </div>
                <span className="record-count">{filteredStudents.length} Records</span>
              </div>

              <div className="student-filter-bar">
                <div className="student-search-box">
                  <span>⌕</span>
                  <input
                    type="text"
                    placeholder="Search by Student ID, name or email..."
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                  />
                </div>

                <select
                  value={studentDepartmentFilter}
                  onChange={e => setStudentDepartmentFilter(e.target.value)}
                >
                  <option value="All">All Departments</option>
                  {[...new Set(students.map(s => s.department))].sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select
                  value={studentStatusFilter}
                  onChange={e => setStudentStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {showStudentForm && (
                <div className="student-form-panel">
                  <div className="student-form-heading">
                    <div>
                      <h3>{editingStudentId ? 'Edit Student Record' : 'Add New Student'}</h3>
                      <p>Enter the student's information below.</p>
                    </div>
                    <button type="button" onClick={() => setShowStudentForm(false)}>×</button>
                  </div>

                  <form onSubmit={handleStudentSubmit}>
                    <div className="student-form-grid">
                      <div>
                        <label>Student ID *</label>
                        <input
                          name="id"
                          value={studentForm.id}
                          onChange={handleStudentFormChange}
                          placeholder="e.g. F23-0508"
                          required
                          disabled={Boolean(editingStudentId)}
                        />
                      </div>
                      <div>
                        <label>Full Name *</label>
                        <input
                          name="name"
                          value={studentForm.name}
                          onChange={handleStudentFormChange}
                          placeholder="Enter full name"
                          required
                        />
                      </div>
                      <div>
                        <label>Email Address *</label>
                        <input
                          type="email"
                          name="email"
                          value={studentForm.email}
                          onChange={handleStudentFormChange}
                          placeholder="student@uoh.edu.pk"
                          required
                        />
                      </div>
                      <div>
                        <label>Department *</label>
                        <select
                          name="department"
                          value={studentForm.department}
                          onChange={handleStudentFormChange}
                          required
                        >
                          <option value="">Select Department</option>
                          <option>Computer Science</option>
                          <option>Management Sciences</option>
                          <option>English</option>
                          <option>Mathematics</option>
                          <option>Physics</option>
                          <option>Chemistry</option>
                          <option>Microbiology</option>
                          <option>Education</option>
                          {departments.map(d => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label>Phone Number</label>
                        <input
                          name="phone"
                          value={studentForm.phone}
                          onChange={handleStudentFormChange}
                          placeholder="03XXXXXXXXX"
                        />
                      </div>
                      <div>
                        <label>Account Status</label>
                        <select
                          name="status"
                          value={studentForm.status}
                          onChange={handleStudentFormChange}
                        >
                          <option>Active</option>
                          <option>Inactive</option>
                        </select>
                      </div>
                    </div>

                    {studentFormError && (
                      <p className="student-alert student-alert-error">{studentFormError}</p>
                    )}

                    <div className="student-form-actions">
                      <button
                        type="button"
                        className="student-cancel-btn"
                        onClick={() => {
                          setShowStudentForm(false)
                          setStudentFormError('')
                        }}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="student-save-btn">
                        {editingStudentId ? 'Save Changes' : 'Add Student'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="table-wrapper">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>STUDENT</th>
                      <th>STUDENT ID</th>
                      <th>DEPARTMENT</th>
                      <th>EMAIL ADDRESS</th>
                      <th>PHONE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td>
                          <div className="student-name-cell">
                            <span className="student-table-avatar">
                              {student.name.charAt(0).toUpperCase()}
                            </span>
                            <strong>{student.name}</strong>
                          </div>
                        </td>
                        <td><span className="student-id-text">{student.id}</span></td>
                        <td>{student.department}</td>
                        <td>{student.email}</td>
                        <td>{student.phone || '—'}</td>
                        <td>
                          <span className={`student-status-badge ${
                            student.status === 'Active' ? 'student-active' : 'student-inactive'
                          }`}>
                            <span></span>{student.status}
                          </span>
                        </td>
                        <td>
                          <div className="student-actions">
                            <button
                              className="student-edit-btn"
                              title="Edit student"
                              onClick={() => openEditStudent(student)}
                            >
                              ✎
                            </button>
                            <button
                              className="student-toggle-btn"
                              title="Change status"
                              onClick={() => toggleStudentStatus(student)}
                            >
                              ⇄
                            </button>
                            <button
                              className="student-delete-btn"
                              title="Delete student"
                              onClick={() => handleDeleteStudent(student.id)}
                            >
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredStudents.length === 0 && (
                <div className="students-empty-state">
                  <div>♙</div>
                  <h3>No Students Found</h3>
                  <p>Try changing your search or filters, or add a new student.</p>
                  <button onClick={openAddStudent}>＋ Add New Student</button>
                </div>
              )}

              <div className="students-table-footer">
                Showing <strong>{filteredStudents.length}</strong> of{' '}
                <strong>{students.length}</strong> students
              </div>
            </div>
          </section>
        )}


        {/* MANAGE STAFF */}
        {userRole === 'Admin' && currentPage === 'manageStaff' && (
          <section className="staff-page">
            <div className="staff-page-heading">
              <div>
                <span className="staff-eyebrow">ADMINISTRATION</span>
                <h1>Manage Staff</h1>
                <p>Manage university staff records, departments and account status.</p>
              </div>
              <button className="staff-add-btn" onClick={openAddStaff}>
                <span>＋</span> Add New Staff
              </button>
            </div>

            <div className="staff-summary">
              <div className="staff-summary-card">
                <div className="staff-summary-icon">♧</div>
                <div><span>Total Staff</span><strong>{staffMembers.length}</strong></div>
              </div>
              <div className="staff-summary-card">
                <div className="staff-summary-icon staff-active-icon">✓</div>
                <div><span>Active Staff</span><strong>{staffMembers.filter(s => s.status === 'Active').length}</strong></div>
              </div>
              <div className="staff-summary-card">
                <div className="staff-summary-icon staff-inactive-icon">−</div>
                <div><span>Inactive Staff</span><strong>{staffMembers.filter(s => s.status === 'Inactive').length}</strong></div>
              </div>
              <div className="staff-summary-card">
                <div className="staff-summary-icon staff-dept-icon">▥</div>
                <div><span>Departments</span><strong>{new Set(staffMembers.map(s => s.department)).size}</strong></div>
              </div>
            </div>

            {staffMessage && (
              <div className="staff-alert staff-alert-success">
                <span>✓</span> {staffMessage}
                <button onClick={() => setStaffMessage('')}>×</button>
              </div>
            )}

            <div className="staff-content-card">
              <div className="staff-content-heading">
                <div>
                  <h2>Staff Directory</h2>
                  <p>View, search, add and update registered university staff.</p>
                </div>
                <span className="staff-record-count">{filteredStaff.length} Records</span>
              </div>

              <div className="staff-filter-bar">
                <div className="staff-search-box">
                  <span>⌕</span>
                  <input
                    type="text"
                    placeholder="Search by Staff ID, name, designation or email..."
                    value={staffSearch}
                    onChange={e => setStaffSearch(e.target.value)}
                  />
                </div>
                <select value={staffDepartmentFilter} onChange={e => setStaffDepartmentFilter(e.target.value)}>
                  <option value="All">All Departments</option>
                  {[...new Set(staffMembers.map(s => s.department))].sort().map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <select value={staffStatusFilter} onChange={e => setStaffStatusFilter(e.target.value)}>
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {showStaffForm && (
                <div className="staff-form-panel">
                  <div className="staff-form-heading">
                    <div>
                      <h3>{editingStaffId ? 'Edit Staff Record' : 'Add New Staff Member'}</h3>
                      <p>Enter the staff member's information below.</p>
                    </div>
                    <button type="button" onClick={() => setShowStaffForm(false)}>×</button>
                  </div>
                  <form onSubmit={handleStaffSubmit}>
                    <div className="staff-form-grid">
                      <div>
                        <label>Staff ID *</label>
                        <input name="id" value={staffForm.id} onChange={handleStaffFormChange} required disabled={Boolean(editingStaffId)} />
                      </div>
                      <div>
                        <label>Full Name *</label>
                        <input name="name" value={staffForm.name} onChange={handleStaffFormChange} placeholder="Enter full name" required />
                      </div>
                      <div>
                        <label>Designation *</label>
                        <input name="designation" value={staffForm.designation} onChange={handleStaffFormChange} placeholder="e.g. Assistant Registrar" required />
                      </div>
                      <div>
                        <label>Department *</label>
                        <select name="department" value={staffForm.department} onChange={handleStaffFormChange} required>
                          <option value="">Select Department</option>
                          {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                        </select>
                      </div>
                      <div>
                        <label>Email Address *</label>
                        <input type="email" name="email" value={staffForm.email} onChange={handleStaffFormChange} placeholder="staff@uoh.edu.pk" required />
                      </div>
                      <div>
                        <label>Phone Number</label>
                        <input name="phone" value={staffForm.phone} onChange={handleStaffFormChange} placeholder="03XXXXXXXXX" />
                      </div>
                      <div>
                        <label>Account Status</label>
                        <select name="status" value={staffForm.status} onChange={handleStaffFormChange}>
                          <option>Active</option>
                          <option>Inactive</option>
                        </select>
                      </div>
                    </div>
                    {staffFormError && <p className="staff-alert staff-alert-error">{staffFormError}</p>}
                    <div className="staff-form-actions">
                      <button type="button" className="staff-cancel-btn" onClick={() => { setShowStaffForm(false); setStaffFormError('') }}>Cancel</button>
                      <button type="submit" className="staff-save-btn">{editingStaffId ? 'Save Changes' : 'Add Staff'}</button>
                    </div>
                  </form>
                </div>
              )}

              <div className="staff-table-wrapper">
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>STAFF MEMBER</th>
                      <th>STAFF ID</th>
                      <th>DESIGNATION</th>
                      <th>DEPARTMENT</th>
                      <th>EMAIL ADDRESS</th>
                      <th>PHONE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStaff.map(staff => (
                      <tr key={staff.id}>
                        <td>
                          <div className="staff-name-cell">
                            <span className="staff-avatar">{staff.name.charAt(0).toUpperCase()}</span>
                            <strong>{staff.name}</strong>
                          </div>
                        </td>
                        <td><span className="staff-id-text">{staff.id}</span></td>
                        <td>{staff.designation}</td>
                        <td>{staff.department}</td>
                        <td>{staff.email}</td>
                        <td>{staff.phone || '—'}</td>
                        <td>
                          <span className={`staff-status-badge ${staff.status === 'Active' ? 'staff-active' : 'staff-inactive'}`}>
                            <span></span>{staff.status}
                          </span>
                        </td>
                        <td>
                          <div className="staff-actions">
                            <button className="staff-edit-btn" title="Edit staff" onClick={() => openEditStaff(staff)}>✎</button>
                            <button className="staff-toggle-btn" title="Change status" onClick={() => toggleStaffStatus(staff)}>⇄</button>
                            <button className="staff-delete-btn" title="Delete staff" onClick={() => deleteStaff(staff)}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredStaff.length === 0 && (
                <div className="staff-empty-state">
                  <div>♧</div>
                  <h3>No Staff Found</h3>
                  <p>Try changing your search or filters, or add a new staff member.</p>
                  <button onClick={openAddStaff}>＋ Add New Staff</button>
                </div>
              )}
              <div className="staff-table-footer">
                Showing <strong>{filteredStaff.length}</strong> of <strong>{staffMembers.length}</strong> staff members
              </div>
            </div>
          </section>
        )}


        {/* MANAGE COMPLAINT CATEGORIES */}
        {userRole === 'Admin' && currentPage === 'manageCategories' && (
          <section className="categories-page">
            <div className="categories-page-heading">
              <div>
                <span className="categories-eyebrow">COMPLAINT CONFIGURATION</span>
                <h1>Manage Categories</h1>
                <p>Create and maintain complaint categories and their responsible departments.</p>
              </div>
              <button className="category-add-btn" onClick={openAddCategory}><span>＋</span> Add New Category</button>
            </div>

            <div className="category-summary">
              <div className="category-summary-card">
                <div className="category-summary-icon">▦</div>
                <div><span>Total Categories</span><strong>{complaintCategories.length}</strong></div>
              </div>
              <div className="category-summary-card">
                <div className="category-summary-icon category-active-icon">✓</div>
                <div><span>Active Categories</span><strong>{complaintCategories.filter(c => c.status === 'Active').length}</strong></div>
              </div>
              <div className="category-summary-card">
                <div className="category-summary-icon category-inactive-icon">−</div>
                <div><span>Inactive Categories</span><strong>{complaintCategories.filter(c => c.status === 'Inactive').length}</strong></div>
              </div>
              <div className="category-summary-card">
                <div className="category-summary-icon category-dept-icon">▤</div>
                <div><span>Departments Covered</span><strong>{new Set(complaintCategories.map(c => c.department)).size}</strong></div>
              </div>
            </div>

            {categoryMessage && <div className="category-alert"><span>✓</span>{categoryMessage}<button onClick={() => setCategoryMessage('')}>×</button></div>}

            <div className="category-content-card">
              <div className="category-content-heading">
                <div><h2>Complaint Category Directory</h2><p>Categories used to classify and route student complaints.</p></div>
                <span className="category-record-count">{filteredCategories.length} Records</span>
              </div>

              <div className="category-info-note">
                <strong>How categories work:</strong> Each category identifies the complaint subject and the department responsible for handling it. Only active categories should be offered when a student submits a complaint.
              </div>

              <div className="category-filter-bar">
                <div className="category-search-box"><span>⌕</span><input value={categorySearch} onChange={e => setCategorySearch(e.target.value)} placeholder="Search category, ID, department..." /></div>
                <select value={categoryDepartmentFilter} onChange={e => setCategoryDepartmentFilter(e.target.value)}>
                  <option value="All">All Departments</option>
                  {[...new Set(complaintCategories.map(c => c.department))].sort().map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
                <select value={categoryStatusFilter} onChange={e => setCategoryStatusFilter(e.target.value)}>
                  <option value="All">All Statuses</option><option value="Active">Active</option><option value="Inactive">Inactive</option>
                </select>
              </div>

              {showCategoryForm && (
                <div className="category-form-panel">
                  <div className="category-form-heading">
                    <div><h3>{editingCategoryId ? 'Edit Complaint Category' : 'Add New Complaint Category'}</h3><p>Define the category and select the department responsible for it.</p></div>
                    <button type="button" onClick={() => setShowCategoryForm(false)}>×</button>
                  </div>
                  <form onSubmit={handleCategorySubmit}>
                    <div className="category-form-grid">
                      <div><label>Category ID</label><input name="id" value={categoryForm.id} onChange={handleCategoryFormChange} disabled /></div>
                      <div><label>Category Name *</label><input name="name" value={categoryForm.name} onChange={handleCategoryFormChange} placeholder="e.g. Internet Connectivity" required /></div>
                      <div><label>Responsible Department *</label><select name="department" value={categoryForm.department} onChange={handleCategoryFormChange} required><option value="">Select Department</option>{departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}</select></div>
                      <div><label>Default Priority</label><select name="priority" value={categoryForm.priority} onChange={handleCategoryFormChange}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div>
                      <div><label>Status</label><select name="status" value={categoryForm.status} onChange={handleCategoryFormChange}><option>Active</option><option>Inactive</option></select></div>
                      <div className="category-description-field"><label>Description</label><textarea name="description" value={categoryForm.description} onChange={handleCategoryFormChange} placeholder="Briefly explain what complaints belong to this category..." rows="3" /></div>
                    </div>
                    {categoryFormError && <p className="category-form-error">{categoryFormError}</p>}
                    <div className="category-form-actions"><button type="button" className="category-cancel-btn" onClick={() => { setShowCategoryForm(false); setCategoryFormError('') }}>Cancel</button><button type="submit" className="category-save-btn">{editingCategoryId ? 'Save Changes' : 'Add Category'}</button></div>
                  </form>
                </div>
              )}

              <div className="category-table-wrapper">
                <table className="category-table">
                  <thead><tr><th>CATEGORY</th><th>CATEGORY ID</th><th>RESPONSIBLE DEPARTMENT</th><th>DEFAULT PRIORITY</th><th>DESCRIPTION</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                  <tbody>
                    {filteredCategories.map(category => (
                      <tr key={category.id}>
                        <td><strong className="category-name">{category.name}</strong></td>
                        <td><span className="category-id">{category.id}</span></td>
                        <td>{category.department}</td>
                        <td><span className={`category-priority category-priority-${category.priority.toLowerCase()}`}>{category.priority}</span></td>
                        <td className="category-description-cell">{category.description || '—'}</td>
                        <td><span className={`category-status ${category.status === 'Active' ? 'category-status-active' : 'category-status-inactive'}`}><span></span>{category.status}</span></td>
                        <td><div className="category-actions"><button className="category-edit-btn" title="Edit category" onClick={() => openEditCategory(category)}>✎</button><button className="category-toggle-btn" title="Change status" onClick={() => toggleCategoryStatus(category)}>⇄</button><button className="category-delete-btn" title="Delete category" onClick={() => deleteCategory(category)}>▤</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredCategories.length === 0 && <div className="category-empty-state"><div>▦</div><h3>No Categories Found</h3><p>Try changing your search or filters, or add a new category.</p><button onClick={openAddCategory}>＋ Add New Category</button></div>}
              <div className="category-table-footer">Showing <strong>{filteredCategories.length}</strong> of <strong>{complaintCategories.length}</strong> categories</div>
            </div>
          </section>
        )}


        {/* MANAGE DEPARTMENTS */}
        {userRole === 'Admin' && currentPage === 'manageDepartments' && (
          <section className="departments-page">
            <div className="departments-page-heading">
              <div><span className="departments-eyebrow">UNIVERSITY ORGANIZATION</span><h1>Manage Departments</h1><p>Create, update and maintain university departments and their contact information.</p></div>
              <button className="department-add-btn" onClick={openAddDepartment}><span>＋</span> Add New Department</button>
            </div>
            <div className="department-summary">
              <div className="department-summary-card"><div className="department-summary-icon">▤</div><div><span>Total Departments</span><strong>{departmentRecords.length}</strong></div></div>
              <div className="department-summary-card"><div className="department-summary-icon department-active-icon">✓</div><div><span>Active Departments</span><strong>{departmentRecords.filter(d => d.status === 'Active').length}</strong></div></div>
              <div className="department-summary-card"><div className="department-summary-icon department-inactive-icon">−</div><div><span>Inactive Departments</span><strong>{departmentRecords.filter(d => d.status === 'Inactive').length}</strong></div></div>
              <div className="department-summary-card"><div className="department-summary-icon department-staff-icon">♙</div><div><span>Staff Assigned</span><strong>{staffMembers.length}</strong></div></div>
            </div>
            {departmentMessage && <div className="department-alert"><span>✓</span>{departmentMessage}<button onClick={() => setDepartmentMessage('')}>×</button></div>}
            <div className="department-content-card">
              <div className="department-content-heading"><div><h2>Department Directory</h2><p>University departments, heads and official contact details.</p></div><span className="department-record-count">{filteredDepartments.length} Records</span></div>
              <div className="department-filter-bar">
                <div className="department-search-box"><span>⌕</span><input value={departmentSearch} onChange={e => setDepartmentSearch(e.target.value)} placeholder="Search department, head, email..." /></div>
                <select value={departmentStatusFilter} onChange={e => setDepartmentStatusFilter(e.target.value)}><option value="All">All Statuses</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select>
              </div>
              {showDepartmentForm && <div className="department-form-panel">
                <div className="department-form-heading"><div><h3>{editingDepartmentId ? 'Edit Department' : 'Add New Department'}</h3><p>Enter department details and contact information.</p></div><button type="button" onClick={() => setShowDepartmentForm(false)}>×</button></div>
                <form onSubmit={handleDepartmentSubmit}>
                  <div className="department-form-grid">
                    <div><label>Department ID</label><input name="id" value={departmentForm.id} disabled /></div>
                    <div><label>Department Name *</label><input name="name" value={departmentForm.name} onChange={handleDepartmentFormChange} placeholder="e.g. Computer Science" required /></div>
                    <div><label>Department Head *</label><input name="head" value={departmentForm.head} onChange={handleDepartmentFormChange} placeholder="Head of Department" required /></div>
                    <div><label>Official Email *</label><input type="email" name="email" value={departmentForm.email} onChange={handleDepartmentFormChange} placeholder="department@uoh.edu.pk" required /></div>
                    <div><label>Contact Phone</label><input name="phone" value={departmentForm.phone} onChange={handleDepartmentFormChange} placeholder="Phone number" /></div>
                    <div><label>Office / Location</label><input name="location" value={departmentForm.location} onChange={handleDepartmentFormChange} placeholder="Building / office" /></div>
                    <div><label>Status</label><select name="status" value={departmentForm.status} onChange={handleDepartmentFormChange}><option>Active</option><option>Inactive</option></select></div>
                    <div className="department-description-field"><label>Description</label><textarea name="description" value={departmentForm.description} onChange={handleDepartmentFormChange} rows="3" placeholder="Department responsibilities..." /></div>
                  </div>
                  {departmentFormError && <p className="department-form-error">{departmentFormError}</p>}
                  <div className="department-form-actions"><button type="button" className="department-cancel-btn" onClick={() => { setShowDepartmentForm(false); setDepartmentFormError('') }}>Cancel</button><button type="submit" className="department-save-btn">{editingDepartmentId ? 'Save Changes' : 'Add Department'}</button></div>
                </form>
              </div>}
              <div className="department-table-wrapper"><table className="department-table"><thead><tr><th>DEPARTMENT</th><th>DEPARTMENT ID</th><th>DEPARTMENT HEAD</th><th>EMAIL</th><th>PHONE</th><th>LOCATION</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                <tbody>{filteredDepartments.map(d => <tr key={d.id}><td><strong className="department-name">{d.name}</strong><small className="department-description">{d.description}</small></td><td><span className="department-id">{d.id}</span></td><td>{d.head}</td><td>{d.email}</td><td>{d.phone || '—'}</td><td>{d.location || '—'}</td><td><span className={`department-status ${d.status === 'Active' ? 'department-status-active' : 'department-status-inactive'}`}><span></span>{d.status}</span></td><td><div className="department-actions"><button title="Edit department" onClick={() => openEditDepartment(d)}>✎</button><button title="Change status" onClick={() => toggleDepartmentStatus(d)}>⇄</button><button className="department-delete-btn" title="Delete department" onClick={() => deleteDepartment(d)}>▤</button></div></td></tr>)}</tbody>
              </table></div>
              {filteredDepartments.length === 0 && <div className="department-empty-state"><h3>No Departments Found</h3><p>Try another search or add a new department.</p><button onClick={openAddDepartment}>＋ Add New Department</button></div>}
              <div className="department-table-footer">Showing <strong>{filteredDepartments.length}</strong> of <strong>{departmentRecords.length}</strong> departments</div>
            </div>
          </section>
        )}


        {/* REPORTS & ANALYTICS */}
        {userRole === 'Admin' && currentPage === 'reports' && (
          <section className="module-section reports-page">
            <div className="module-heading reports-heading">
              <div>
                <h1>Reports &amp; Analytics</h1>
                <p>Monitor complaint trends, department performance and resolution progress.</p>
              </div>
              <div className="reports-heading-actions">
                <span className="module-tag">Admin Module</span>
                <button className="report-export-btn" onClick={exportReportsCSV}>⇩ Export CSV</button>
              </div>
            </div>

            <div className="reports-filter-bar">
              <div className="report-search-wrap">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search complaint, student or department..."
                  value={reportSearch}
                  onChange={e => setReportSearch(e.target.value)}
                />
              </div>
              <select value={reportDepartmentFilter} onChange={e => setReportDepartmentFilter(e.target.value)}>
                <option value="All">All Departments</option>
                {reportDepartments.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
              <select value={reportStatusFilter} onChange={e => setReportStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <button className="report-reset-btn" onClick={() => {
                setReportSearch('')
                setReportDepartmentFilter('All')
                setReportStatusFilter('All')
              }}>Reset</button>
            </div>

            <div className="report-kpi-grid">
              <article className="report-kpi-card">
                <div className="report-kpi-top"><span className="report-kpi-icon blue">▤</span><span className="report-kpi-caption">Total Complaints</span></div>
                <strong>{reportTotal}</strong>
                <small>Based on selected filters</small>
              </article>
              <article className="report-kpi-card">
                <div className="report-kpi-top"><span className="report-kpi-icon green">✓</span><span className="report-kpi-caption">Resolved</span></div>
                <strong>{reportResolved}</strong>
                <small>{reportResolutionRate}% resolution rate</small>
              </article>
              <article className="report-kpi-card">
                <div className="report-kpi-top"><span className="report-kpi-icon orange">◷</span><span className="report-kpi-caption">Pending</span></div>
                <strong>{reportPending}</strong>
                <small>Awaiting action</small>
              </article>
              <article className="report-kpi-card">
                <div className="report-kpi-top"><span className="report-kpi-icon purple">↻</span><span className="report-kpi-caption">In Progress</span></div>
                <strong>{reportInProgress}</strong>
                <small>Currently being handled</small>
              </article>
            </div>

            <div className="reports-chart-grid">
              <article className="report-panel">
                <div className="report-panel-heading">
                  <div><h2>Complaints by Department</h2><p>Number of complaints in each department</p></div>
                  <span className="report-panel-icon">▥</span>
                </div>
                {reportDepartmentCounts.length ? (
                  <div className="report-bars">
                    {reportDepartmentCounts.map(item => (
                      <div className="report-bar-row" key={item.name}>
                        <span className="report-bar-label" title={item.name}>{item.name}</span>
                        <div className="report-bar-track"><div className="report-bar-fill" style={{ width: `${(item.count / reportMaxDepartmentCount) * 100}%` }} /></div>
                        <strong>{item.count}</strong>
                      </div>
                    ))}
                  </div>
                ) : <div className="report-empty-state">No department data matches these filters.</div>}
              </article>

              <article className="report-panel">
                <div className="report-panel-heading">
                  <div><h2>Complaint Status</h2><p>Current status distribution</p></div>
                  <span className="report-panel-icon">◉</span>
                </div>
                <div className="report-status-list">
                  {reportStatusCounts.map(item => {
                    const percent = reportTotal ? Math.round(item.count / reportTotal * 100) : 0
                    return (
                      <div className="report-status-item" key={item.name}>
                        <div className="report-status-line"><span><i className={`report-status-dot ${item.name.toLowerCase().replace(' ', '-')}`} />{item.name}</span><strong>{item.count} <small>({percent}%)</small></strong></div>
                        <div className="report-status-track"><div className={`report-status-fill ${item.name.toLowerCase().replace(' ', '-')}`} style={{ width: `${percent}%` }} /></div>
                      </div>
                    )
                  })}
                </div>
                <div className="report-resolution-summary"><span>Overall resolution rate</span><strong>{reportResolutionRate}%</strong></div>
              </article>
            </div>

            <article className="report-panel report-table-panel">
              <div className="report-panel-heading">
                <div><h2>Complaint Report</h2><p>Detailed records included in the current report</p></div>
                <span className="report-record-count">{reportTotal} records</span>
              </div>
              <div className="report-table-scroll">
                <table className="report-table">
                  <thead><tr><th>Complaint ID</th><th>Complaint Title</th><th>Student ID</th><th>Department</th><th>Date</th><th>Priority</th><th>Status</th></tr></thead>
                  <tbody>
                    {reportComplaints.length ? reportComplaints.map(c => (
                      <tr key={c.id}>
                        <td className="report-id-cell">{c.id}</td><td>{c.title}</td><td>{c.studentId}</td><td>{c.department}</td><td>{c.date}</td>
                        <td><span className={`report-priority ${String(c.priority || '').toLowerCase()}`}>{c.priority || '—'}</span></td>
                        <td><span className={`report-status-badge ${String(c.status || '').toLowerCase().replace(' ', '-')}`}>{c.status}</span></td>
                      </tr>
                    )) : <tr><td colSpan="7" className="report-no-results">No complaints found for the selected filters.</td></tr>}
                  </tbody>
                </table>
              </div>
            </article>
            <p className="report-data-note">Note: These analytics use the complaint records currently stored in this frontend demo. Live database reporting will be connected during the backend phase.</p>
          </section>
        )}


        {/* NOTIFICATIONS */}
        {userRole === 'Admin' && currentPage === 'notifications' && (
          <section className="module-section notifications-page">
            <div className="module-heading notifications-heading">
              <div>
                <h1>Notifications</h1>
                <p>Create announcements and manage portal notifications.</p>
              </div>
              <span className="module-tag">Admin Module</span>
            </div>

            <div className="notification-summary-grid">
              <article className="notification-summary-card">
                <span className="notification-summary-icon">▣</span>
                <div><small>Total Notifications</small><strong>{notifications.length}</strong></div>
              </article>
              <article className="notification-summary-card">
                <span className="notification-summary-icon unread-icon">●</span>
                <div><small>Unread Notifications</small><strong>{unreadNotificationCount}</strong></div>
              </article>
              <article className="notification-summary-card">
                <span className="notification-summary-icon sent-icon">✓</span>
                <div><small>Read Notifications</small><strong>{notifications.length - unreadNotificationCount}</strong></div>
              </article>
            </div>

            <div className="notification-content-grid">
              <article className="notification-compose-panel">
                <div className="notification-panel-heading">
                  <div><h2>Create Notification</h2><p>Compose an announcement for portal users</p></div>
                  <span className="notification-heading-symbol">＋</span>
                </div>
                <form className="notification-form" onSubmit={sendNotification}>
                  <label>Notification Title</label>
                  <input value={notificationTitle} onChange={e => setNotificationTitle(e.target.value)} placeholder="Enter notification title" maxLength="90" />
                  <label>Message</label>
                  <textarea value={notificationMessage} onChange={e => setNotificationMessage(e.target.value)} placeholder="Write your announcement or message..." rows="5" maxLength="500" />
                  <div className="notification-form-row">
                    <div><label>Send To</label>
                      <select value={notificationAudience} onChange={e => setNotificationAudience(e.target.value)}>
                        <option>All Users</option><option>Students</option><option>Staff</option><option>Admin</option>
                      </select>
                    </div>
                    <div><label>Priority</label>
                      <select value={notificationType} onChange={e => setNotificationType(e.target.value)}>
                        <option>General</option><option>Important</option><option>Urgent</option>
                      </select>
                    </div>
                  </div>
                  {notificationFeedback && <p className="notification-feedback">{notificationFeedback}</p>}
                  <button type="submit" className="notification-send-btn">➤ Send Notification</button>
                </form>
              </article>

              <article className="notification-list-panel">
                <div className="notification-panel-heading notification-list-heading">
                  <div><h2>Notification Centre</h2><p>Review and manage announcements</p></div>
                  <button type="button" className="notification-mark-all" onClick={markAllNotificationsRead} disabled={!unreadNotificationCount}>Mark all as read</button>
                </div>
                <div className="notification-toolbar">
                  <input value={notificationSearch} onChange={e => setNotificationSearch(e.target.value)} placeholder="Search notifications..." />
                  <select value={notificationFilter} onChange={e => setNotificationFilter(e.target.value)}>
                    <option value="All">All</option><option value="Unread">Unread</option><option value="Read">Read</option><option value="General">General</option><option value="Important">Important</option><option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div className="notification-items">
                  {filteredNotifications.length ? filteredNotifications.map(item => (
                    <article className={`notification-item ${item.read ? 'is-read' : 'is-unread'}`} key={item.id}>
                      <span className={`notification-type-mark ${item.type.toLowerCase()}`}>{item.type === 'Urgent' ? '!' : item.type === 'Important' ? '◆' : 'i'}</span>
                      <div className="notification-item-body">
                        <div className="notification-item-title-row"><h3>{item.title}</h3><span className={`notification-priority ${item.type.toLowerCase()}`}>{item.type}</span></div>
                        <p>{item.message}</p>
                        <div className="notification-meta"><span>{item.date}</span><span>To: {item.audience}</span><span>{item.read ? 'Read' : 'Unread'}</span></div>
                        <div className="notification-item-actions">
                          {!item.read && <button type="button" onClick={() => markNotificationRead(item.id)}>Mark as read</button>}
                          <button type="button" className="notification-delete" onClick={() => deleteNotification(item.id)}>Delete</button>
                        </div>
                      </div>
                    </article>
                  )) : <div className="notification-empty">No notifications match your search or filter.</div>}
                </div>
              </article>
            </div>
          </section>
        )}


        {/* AUDIT LOGS */}
        {userRole === 'Admin' && currentPage === 'auditLogs' && (
          <section className="module-section audit-page">
            <div className="module-heading audit-heading">
              <div>
                <h1>Audit Logs</h1>
                <p>Review administrative and user activities across the complaint portal.</p>
              </div>
              <div className="audit-heading-actions">
                <span className="module-tag">Admin Module</span>
                <button className="audit-export-btn" onClick={exportAuditLogsCSV}>⇩ Export CSV</button>
              </div>
            </div>

            <div className="audit-summary-grid">
              <article className="audit-summary-card">
                <span className="audit-summary-icon blue">▤</span>
                <div><small>Total Activities</small><strong>{auditLogs.length}</strong></div>
              </article>
              <article className="audit-summary-card">
                <span className="audit-summary-icon green">✓</span>
                <div><small>Successful</small><strong>{auditLogs.filter(log => log.status === 'Success').length}</strong></div>
              </article>
              <article className="audit-summary-card">
                <span className="audit-summary-icon red">!</span>
                <div><small>Failed Activities</small><strong>{auditLogs.filter(log => log.status === 'Failed').length}</strong></div>
              </article>
              <article className="audit-summary-card">
                <span className="audit-summary-icon purple">♙</span>
                <div><small>Users Recorded</small><strong>{new Set(auditLogs.map(log => log.actor)).size}</strong></div>
              </article>
            </div>

            <div className="audit-filter-panel">
              <div className="audit-search-box">
                <span>⌕</span>
                <input value={auditSearch} onChange={e => setAuditSearch(e.target.value)} placeholder="Search user, action, module, log ID..." />
              </div>
              <select value={auditActionFilter} onChange={e => setAuditActionFilter(e.target.value)}>
                <option value="All">All Actions</option>
                {[...new Set(auditLogs.map(log => log.action))].map(action => <option key={action} value={action}>{action}</option>)}
              </select>
              <select value={auditRoleFilter} onChange={e => setAuditRoleFilter(e.target.value)}>
                <option value="All">All Roles</option>
                <option value="Administrator">Administrator</option>
                <option value="Staff">Staff</option>
                <option value="Student">Student</option>
              </select>
              <select value={auditStatusFilter} onChange={e => setAuditStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Success">Success</option>
                <option value="Failed">Failed</option>
              </select>
              <button className="audit-reset-btn" onClick={() => {
                setAuditSearch('')
                setAuditActionFilter('All')
                setAuditRoleFilter('All')
                setAuditStatusFilter('All')
              }}>Reset</button>
            </div>

            <article className="audit-table-panel">
              <div className="audit-table-heading">
                <div><h2>Activity History</h2><p>Recorded events and account activity</p></div>
                <span className="audit-record-count">{filteredAuditLogs.length} records</span>
              </div>
              <div className="audit-table-scroll">
                <table className="audit-table">
                  <thead><tr><th>Log ID</th><th>User</th><th>Action</th><th>Module</th><th>Target</th><th>Date &amp; Time</th><th>Status</th><th>Details</th></tr></thead>
                  <tbody>
                    {filteredAuditLogs.length ? filteredAuditLogs.map(log => (
                      <tr key={log.id}>
                        <td className="audit-id">{log.id}</td>
                        <td><strong>{log.actor}</strong><small className="audit-role">{log.role}</small></td>
                        <td>{log.action}</td>
                        <td>{log.module}</td>
                        <td>{log.target}</td>
                        <td>{log.date}<small className="audit-role">{log.time}</small></td>
                        <td><span className={`audit-status ${log.status.toLowerCase()}`}>{log.status}</span></td>
                        <td><button className="audit-view-btn" onClick={() => setSelectedAuditLog(log)}>View</button></td>
                      </tr>
                    )) : <tr><td colSpan="8" className="audit-no-results">No activity records match your search or filters.</td></tr>}
                  </tbody>
                </table>
              </div>
            </article>

            {selectedAuditLog && (
              <div className="audit-modal-backdrop" onClick={() => setSelectedAuditLog(null)}>
                <section className="audit-detail-modal" onClick={e => e.stopPropagation()}>
                  <div className="audit-modal-heading">
                    <div><h2>Activity Details</h2><p>{selectedAuditLog.id}</p></div>
                    <button onClick={() => setSelectedAuditLog(null)} aria-label="Close details">×</button>
                  </div>
                  <div className="audit-detail-grid">
                    <div><small>User</small><strong>{selectedAuditLog.actor}</strong></div>
                    <div><small>Role</small><strong>{selectedAuditLog.role}</strong></div>
                    <div><small>Action</small><strong>{selectedAuditLog.action}</strong></div>
                    <div><small>Module</small><strong>{selectedAuditLog.module}</strong></div>
                    <div><small>Target</small><strong>{selectedAuditLog.target}</strong></div>
                    <div><small>Date &amp; Time</small><strong>{selectedAuditLog.date} · {selectedAuditLog.time}</strong></div>
                    <div><small>IP Address</small><strong>{selectedAuditLog.ip}</strong></div>
                    <div><small>Status</small><strong>{selectedAuditLog.status}</strong></div>
                    <div className="audit-detail-wide"><small>Description</small><strong>{selectedAuditLog.details}</strong></div>
                  </div>
                  <button className="audit-modal-close" onClick={() => setSelectedAuditLog(null)}>Close</button>
                </section>
              </div>
            )}
          </section>
        )}

        {/* OTHER ADMIN MODULES */}
        {userRole === 'Admin' &&
          adminPageTitles[currentPage] &&
          ![
            'allComplaints',
            'manageComplaints',
            'assignComplaints',
            'manageStudents',
            'manageStaff',
            'manageDepartments',
            'manageCategories',
            'reports',
            'notifications',
            'auditLogs'
          ].includes(currentPage) && (
            <section className="module-section">
              <div className="module-heading">
                <div>
                  <h1>{adminPageTitles[currentPage]}</h1>
                  <p>Admin workspace for {adminPageTitles[currentPage].toLowerCase()}.</p>
                </div>
                <span className="module-tag">Admin Module</span>
              </div>

              <div className="module-placeholder">
                <div className="module-placeholder-icon">⚙</div>
                <h2>{adminPageTitles[currentPage]}</h2>
                <p>
                  This section has been added to the Admin Portal navigation.
                  Its working features will be developed in the next coding steps.
                </p>
              </div>
            </section>
          )}
      </main>
    </div>
  )
}

export default App
