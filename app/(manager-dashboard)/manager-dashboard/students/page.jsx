'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Filter,
  Download,
  Upload,
  X,
  User,
  Calendar,
  BookOpen,
  Award,
  ChevronDown,
  MoreVertical,
  GraduationCap,
  QrCode,
  CheckCircle,
  XCircle
} from 'lucide-react';
import {QRCodeCanvas} from 'qrcode.react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

// Student Form Component (for Add/Edit)
// Student Form Component (for Add/Edit)
const StudentForm = ({ student, isOpen, onClose, onSave, teachers }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    course_title: '',
    teacher_id: '',
    course_start_date: '',
    completed_date: '',
    graduate_status: 'inprogress',
    student_active: false,
    student_enrolled: false,
    image: null,
    imagePreview: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function to format date for input field (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  };

  useEffect(() => {
    if (student) {
      setFormData({
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        course_title: student.course_title || '',
        teacher_id: student.teacher_id || '',
        course_start_date: formatDateForInput(student.course_start_date),
        completed_date: formatDateForInput(student.completed_date),
        graduate_status: student.graduate_status || 'inprogress',
        student_active: student.student_active===1?true:false || false,
        student_enrolled: student.student_enrolled===1?true:false || false,
        image: null,
        imagePreview: student.image || ''
      });
    } else {
      setFormData({
        first_name: '',
        last_name: '',
        course_title: '',
        teacher_id: '',
        course_start_date: '',
        completed_date: '',
        graduate_status: 'inprogress',
        student_active: false,
        student_enrolled: false,
        image: null,
        imagePreview: ''
      });
    }
  }, [student]);

  // Rest of the component remains the same...

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          imagePreview: reader.result
        }));
      };
      reader.readAsDataURL(file);
      setFormData(prev => ({ ...prev, image: file }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.course_title.trim()) newErrors.course_title = 'Course title is required';
    if (!formData.teacher_id) newErrors.teacher_id = 'Teacher selection is required';
    if (!formData.course_start_date) newErrors.course_start_date = 'Starting date is required';
    
    // If status is completed, completed date is required
    if (formData.graduate_status === 'completed' && !formData.completed_date) {
      newErrors.completed_date = 'Completed date is required for graduated students';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Error saving student:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-[#5C4D82]">
            {student ? 'Edit Student' : 'Add New Student'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {formData.imagePreview ? (
                  <img 
                    src={formData.imagePreview} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={40} className="text-gray-400" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-[#5C4D82] text-white p-1 rounded-full cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Edit size={14} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.first_name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.first_name && (
                <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.last_name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.last_name && (
                <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course Title *
            </label>
            <input
              type="text"
              name="course_title"
              value={formData.course_title}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.course_title ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.course_title && (
              <p className="text-red-500 text-xs mt-1">{errors.course_title}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teacher *
            </label>
            <select
              name="teacher_id"
              value={formData.teacher_id}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.teacher_id ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select a teacher</option>
              {teachers.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.first_name} {teacher.last_name}
                </option>
              ))}
            </select>
            {errors.teacher_id && (
              <p className="text-red-500 text-xs mt-1">{errors.teacher_id}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Starting Date *
              </label>
              <input
                type="date"
                name="course_start_date"
                value={formData.course_start_date}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.course_start_date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.course_start_date && (
                <p className="text-red-500 text-xs mt-1">{errors.course_start_date}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Completed Date
              </label>
              <input
                type="date"
                name="completed_date"
                value={formData.completed_date}
                onChange={handleChange}
                disabled={formData.graduate_status !== 'completed'}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  formData.graduate_status !== 'completed' ? 'bg-gray-100' : ''
                } ${errors.completed_date ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.completed_date && (
                <p className="text-red-500 text-xs mt-1">{errors.completed_date}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                name="graduate_status"
                value={formData.graduate_status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              >
                <option value="inprogress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>

            <div className="flex items-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="student_active"
                  checked={formData.student_active}
                  onChange={handleChange}
                  className="mr-2 text-[#5C4D82] focus:ring-[#5C4D82]"
                />
                <span className="text-sm">Active Student</span>
              </label>
            </div>

            <div className="flex items-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="student_enrolled"
                  checked={formData.student_enrolled}
                  onChange={handleChange}
                  className="mr-2 text-[#5C4D82] focus:ring-[#5C4D82]"
                />
                <span className="text-sm">Currently Enrolled</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : student ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// QR Code Modal Component
const QRCodeModal = ({ student, isOpen, onClose }) => {
  if (!isOpen) return null;

  const downloadQRCode = () => {
    const canvas = document.getElementById(`qrcode-${student.student_id}`);
    if (canvas) {
      const pngUrl = canvas
        .toDataURL("image/png")
        .replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `${student.first_name}_${student.last_name}_qrcode.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#5C4D82]">
            Student Verification QR Code
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="mb-4 p-2 bg-white rounded-lg">
            <QRCodeCanvas 
              value={`${window.location.origin}/students/verification/?student_id=${student.student_id}`} 
              id={`qrcode-${student.student_id}`} 
              size={200}
            />
          </div>
          
          <p className="text-sm text-gray-600 mb-4 text-center">
            Scan this QR code to verify {student.first_name} {student.last_name}'s student status
          </p>
          
          <div className="flex space-x-3">
            <button
              onClick={downloadQRCode}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95]"
            >
              <Download size={16} className="mr-2" />
              Download QR Code
            </button>
            
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Student Card Component
const StudentCard = ({ student, onEdit, onDelete, onShowQR, teachers }) => {
  const [showMenu, setShowMenu] = useState(false);
  
  const teacher = teachers.find(t => t.id === student.teacher_id);
  const teacherName = teacher ? `${teacher.first_name} ${teacher.last_name}` : 'Not assigned';
  
  const statusConfig = {
    inprogress: { text: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    completed: { text: 'Completed', color: 'bg-green-100 text-green-800' },
    dropped: { text: 'Dropped', color: 'bg-red-100 text-red-800' }
  };
  
  const status = statusConfig[student.graduate_status] || statusConfig.inprogress;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 flex">
      <div className="flex-shrink-0 mr-4">
        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
          {student.image ? (
            <img 
              src={student.image} 
              alt={`${student.first_name} ${student.last_name}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={24} className="text-gray-400" />
          )}
        </div>
      </div>
      
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg">{student.first_name} {student.last_name}</h3>
            <p className="text-gray-600 text-sm">{student.course_title}</p>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded hover:bg-gray-100"
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg border z-10">
                <button
                  onClick={() => {
                    onShowQR(student);
                    setShowMenu(false);
                  }}
                  className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <QrCode size={14} className="mr-2" />
                  Show QR Code
                </button>
                <button
                  onClick={() => {
                    onEdit(student);
                    setShowMenu(false);
                  }}
                  className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Edit size={14} className="mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => {
                    onDelete(student.id, student.first_name, student.last_name);
                    setShowMenu(false);
                  }}
                  className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-2 flex flex-wrap gap-2">
          {/* <span className={`px-2 py-1 rounded-full text-xs ${status.color}`}>
            {status.text}
          </span> */}
          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
            Teacher: {teacherName}
          </span>
          {student.student_active?(
            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs flex items-center">
              <CheckCircle size={12} className="mr-1" /> Active
            </span>
          ):(
            <span className="px-2 py-1 bg-red-400 text-white rounded-full text-xs flex items-center">
              <XCircle size={12} className="mr-1" /> InActive
            </span>
          )}
          {student.student_enrolled?  (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs flex items-center">
              <CheckCircle size={12} className="mr-1" /> Enrolled
            </span>
          ):
           (
            <span className="px-2 py-1 bg-red-400 text-white rounded-full text-xs flex items-center">
              <CheckCircle size={12} className="mr-1" /> Not Enrolled
            </span>
          )}
        </div>
        
        <div className="mt-3 text-sm text-gray-500">
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>Started: {new Date(student.course_start_date).toLocaleDateString()}</span>
          </div>
          {student.completed_date && (
            <div className="flex items-center">
              <Calendar size={14} className="mr-1" />
              <span>Completed: {new Date(student.completed_date).toLocaleDateString()}</span>
            </div>
          )}
        </div>
        
        <button
          onClick={() => onShowQR(student)}
          className="mt-3 flex items-center text-sm text-[#5C4D82] hover:text-[#6B5B95]"
        >
          <QrCode size={14} className="mr-1" />
          View Verification QR Code
        </button>
      </div>
    </div>
  );
};

// Confirmation Dialog Component
const ConfirmationDialog = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Students Page Component
export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [enrolledFilter, setEnrolledFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [deleteConfirm, setDeleteConfirm] = useState({
    isOpen: false,
    studentId: null,
    studentName: ''
  });

  // Fetch students and teachers from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/student');
        if(response.status===401){
          router.push("/admin-auth-login")
          // localStorage.clear('adminToken')
          sessionStorage.clear('managerToken')
          return toast.info('Your session is expired. Please try to login again.')
        }
        const result = await response.json();
        
        if (result.success) {
          setStudents(result.data);
          setFilteredStudents(result.data);
          setTeachers(result.teachers || []);
        } else {
          console.error('Failed to fetch data:', result.message);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter students based on search and status
  useEffect(() => {
    let result = students;
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(student => 
        student.first_name.toLowerCase().includes(term) ||
        student.last_name.toLowerCase().includes(term) ||
        student.course_title.toLowerCase().includes(term) ||
        student.student_id.toLowerCase().includes(term)
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(student => student.graduate_status === statusFilter);
    }
    
    // Apply active filter
    if (activeFilter !== 'all') {
      const isActive = activeFilter === 'active';
      result = result.filter(student => student.student_active === isActive);
    }
    
    // Apply enrolled filter
    if (enrolledFilter !== 'all') {
      const isEnrolled = enrolledFilter === 'enrolled';
      result = result.filter(student => student.student_enrolled === isEnrolled);
    }
    
    setFilteredStudents(result);
  }, [searchTerm, statusFilter, activeFilter, enrolledFilter, students]);

  const handleAddStudent = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const handleShowQRCode = (student) => {
    setSelectedStudent(student);
    setIsQRCodeOpen(true);
  };

  const handleSaveStudent = async (formData) => {
    try {
      const formDataToSend = new FormData();
      
      // Append all fields to FormData
      Object.keys(formData).forEach(key => {
        if (key === 'image' && formData[key]) {
          formDataToSend.append('image', formData[key]);
        } else if (formData[key] !== null && formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // For updates, include the student ID
      if (editingStudent) {
        formDataToSend.append('id', editingStudent.id);
      }
      
      const url = '/api/student';
      const method = editingStudent ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formDataToSend,
      });
       if(response.status===401){
          router.push("/admin-auth-login")
          // localStorage.clear('adminToken')
          sessionStorage.clear('adminToken')
          return toast.info('Your session is expired. Please try to login again.')
        }
      const result = await response.json();
      
      if (result.success) {
        // Refresh the student list
        const studentsResponse = await fetch('/api/student');
        const studentsResult = await studentsResponse.json();
        
        if (studentsResult.success) {
          setStudents(studentsResult.data);
          setFilteredStudents(studentsResult.data);
        }
        
        return result;
      } else {
        throw new Error(result.message || 'Failed to save student');
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
      throw error;
    }
  };

  const handleDeleteStudent = async (id) => {
    try {
      const response = await fetch('/api/student', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
       if(response.status===401){
          router.push("/admin-auth-login")
          // localStorage.clear('adminToken')
          sessionStorage.clear('adminToken')
          return toast.info('Your session is expired. Please try to login again.')
        }
      const result = await response.json();
      
      if (result.success) {
        // Remove the student from the local state
        setStudents(prev => prev.filter(student => student.id !== id));
        setFilteredStudents(prev => prev.filter(student => student.id !== id));
      } else {
        throw new Error(result.message || 'Failed to delete student');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setDeleteConfirm({ isOpen: false, studentId: null, studentName: '' });
    }
  };

  const confirmDelete = (id, firstName, lastName) => {
    setDeleteConfirm({
      isOpen: true,
      studentId: id,
      studentName: `${firstName} ${lastName}`
    });
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
  };

  const handleCloseQRCode = () => {
    setIsQRCodeOpen(false);
    setSelectedStudent(null);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#5C4D82]"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#5C4D82]">Student Management</h2>
        <p className="text-gray-600">Manage all students in the institution</p>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="inprogress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="dropped">Dropped</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
              </div>

              <div className="relative">
                <select
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] text-sm"
                >
                  <option value="all">All Active</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
              </div>

              <div className="relative">
                <select
                  value={enrolledFilter}
                  onChange={(e) => setEnrolledFilter(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] text-sm"
                >
                  <option value="all">All Enrollment</option>
                  <option value="enrolled">Enrolled</option>
                  <option value="not-enrolled">Not Enrolled</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={handleAddStudent}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95]"
            >
              <Plus size={16} className="mr-2" />
              Add Student
            </button>
          </div>
        </div>
      </div>

      {/* Students Grid */}
      {filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map(student => (
            <StudentCard
              key={student.id}
              student={student}
              teachers={teachers}
              onEdit={handleEditStudent}
              onDelete={confirmDelete}
              onShowQR={handleShowQRCode}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <GraduationCap size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No students found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || statusFilter !== 'all' || activeFilter !== 'all' || enrolledFilter !== 'all'
              ? 'Try adjusting your search or filter criteria' 
              : 'Get started by adding your first student'
            }
          </p>
          {(searchTerm || statusFilter !== 'all' || activeFilter !== 'all' || enrolledFilter !== 'all') ? (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setActiveFilter('all');
                setEnrolledFilter('all');
              }}
              className="px-4 py-2 text-[#5C4D82] hover:bg-[#5C4D82] hover:text-white rounded-lg border border-[#5C4D82]"
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={handleAddStudent}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] mx-auto"
            >
              <Plus size={16} className="mr-2" />
              Add Student
            </button>
          )}
        </div>
      )}

      {/* Student Form Modal */}
      <StudentForm
        student={editingStudent}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveStudent}
        teachers={teachers}
      />

      {/* QR Code Modal */}
      {selectedStudent && (
        <QRCodeModal
          student={selectedStudent}
          isOpen={isQRCodeOpen}
          onClose={handleCloseQRCode}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Student"
        message={`Are you sure you want to delete ${deleteConfirm.studentName}? This action cannot be undone.`}
        onConfirm={() => handleDeleteStudent(deleteConfirm.studentId)}
        onCancel={() => setDeleteConfirm({ isOpen: false, studentId: null, studentName: '' })}
      />
    </div>
  );
}