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
  ImageIcon,
  AlertCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';

// Confirmation Dialog Component
const ConfirmationDialog = ({ isOpen, onClose, onConfirm, title, message, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <AlertCircle className="text-yellow-500 mr-2" size={24} />
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-6">{message}</p>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Teacher Form Component (for Add/Edit)
const TeacherForm = ({ teacher, isOpen, onClose, onSave, isLoading }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    qualification: '',
    specialization: '',
    join_date: '',
    resign_date: '',
    status: 'active',
    image: null
  });

  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (teacher) {
      setFormData({
        first_name: teacher.first_name || '',
        last_name: teacher.last_name || '',
        qualification: teacher.qualification || '',
        specialization: teacher.specialization || '',
        join_date: teacher.join_date ? teacher.join_date.split('T')[0] : '',
        resign_date: teacher.resign_date ? teacher.resign_date.split('T')[0] : '',
        status: teacher.status || 'active',
        image: null
      });
      
      if (teacher.image_url) {
        setImagePreview(teacher.image_url);
      } else {
        setImagePreview('');
      }
    } else {
      setFormData({
        first_name: '',
        last_name: '',
        qualification: '',
        specialization: '',
        join_date: '',
        resign_date: '',
        status: 'active',
        image: null
      });
      setImagePreview('');
    }
  }, [teacher]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, image: 'Please select an image file' }));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image must be less than 5MB' }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setFormData(prev => ({ ...prev, image: file }));
      
      // Clear image error
      if (errors.image) {
        setErrors(prev => ({ ...prev, image: '' }));
      }
    }
  };

  const removeImage = () => {
    setImagePreview('');
    setFormData(prev => ({ ...prev, image: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.qualification.trim()) newErrors.qualification = 'Qualification is required';
    if (!formData.specialization.trim()) newErrors.specialization = 'Specialization is required';
    if (!formData.join_date) newErrors.join_date = 'Join date is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Create FormData to handle file upload
      const submitData = new FormData();
      
        submitData.append('first_name', formData.first_name)
    submitData.append('last_name', formData.last_name)
    submitData.append('first_name', formData.first_name)
    submitData.append('qualification', formData.qualification)
    submitData.append('specialization', formData.specialization)
    submitData.append('join_date', formData.join_date)
    submitData.append('resign_date', formData.resign_date)
    submitData.append('image', formData.image)
    submitData.append('status', formData.status)

      // If editing, append the teacher ID
      if (teacher?.id) {
        submitData.append('id', teacher.id);
      }

      onSave(submitData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-[#5C4D82]">
            {teacher ? 'Edit Teacher' : 'Add New Teacher'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-gray-300">
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={40} className="text-gray-400" />
                )}
              </div>
              
              <label className="absolute bottom-0 right-0 bg-[#5C4D82] text-white p-2 rounded-full cursor-pointer shadow-md hover:bg-[#6B5B95] transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Edit size={16} />
              </label>

              {imagePreview && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full cursor-pointer shadow-md hover:bg-red-600 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {errors.image && (
            <p className="text-red-500 text-xs text-center mt-2">{errors.image}</p>
          )}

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
              Qualification *
            </label>
            <input
              type="text"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.qualification ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.qualification && (
              <p className="text-red-500 text-xs mt-1">{errors.qualification}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specialization *
            </label>
            <input
              type="text"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.specialization ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.specialization && (
              <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Join Date *
              </label>
              <input
                type="date"
                name="join_date"
                value={formData.join_date}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.join_date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.join_date && (
                <p className="text-red-500 text-xs mt-1">{errors.join_date}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resign Date
              </label>
              <input
                type="date"
                name="resign_date"
                value={formData.resign_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] disabled:opacity-50 flex items-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  {teacher ? 'Update' : 'Add'} Teacher
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Teacher Card Component
const TeacherCard = ({ teacher, onEdit, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  
  const status = teacher.resign_date || teacher.status === 'inactive'
    ? { text: 'Inactive', color: 'bg-red-100 text-red-800' } 
    : { text: 'Active', color: 'bg-green-100 text-green-800' };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 flex hover:shadow-md transition-shadow">
      <div className="flex-shrink-0 mr-4">
        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-gray-300">
          {teacher.image ? (
            <img 
              src={teacher.image} 
              alt={`${teacher.first_name} ${teacher.last_name}`}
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
            <h3 className="font-semibold text-lg text-gray-800">{teacher.first_name} {teacher.last_name}</h3>
            <p className="text-gray-600 text-sm">{teacher.qualification}</p>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg border z-10">
                <button
                  onClick={() => {
                    onEdit(teacher);
                    setShowMenu(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <Edit size={14} className="mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => {
                    onDelete(teacher);
                    setShowMenu(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-2 flex flex-wrap gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
            {status.text}
          </span>
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
            {teacher.specialization}
          </span>
        </div>
        
        <div className="mt-3 text-sm text-gray-500">
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>Joined: {new Date(teacher.join_date).toLocaleDateString()}</span>
          </div>
          {teacher.resign_date && (
            <div className="flex items-center">
              <Calendar size={14} className="mr-1" />
              <span>Resigned: {new Date(teacher.resign_date).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Teachers Page Component
export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [deletingTeacher, setDeletingTeacher] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();
  // Load teachers from API
  const fetchTeachers = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/teacher');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch teachers: ${response.status}`);
      }
       if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      
      const result = await response.json();
      
      if (result.success) {
        setTeachers(result.data);
        setFilteredTeachers(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch teachers');
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load teachers on component mount
  useEffect(() => {
    fetchTeachers();
  }, []);

  // Filter teachers based on search and status
  useEffect(() => {
    let result = teachers;
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(teacher => 
        teacher.first_name.toLowerCase().includes(term) ||
        teacher.last_name.toLowerCase().includes(term) ||
        teacher.qualification.toLowerCase().includes(term) ||
        teacher.specialization.toLowerCase().includes(term)
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(teacher => 
        statusFilter === 'active' 
          ?  teacher.status !== 'inactive'
          :  teacher.status === 'inactive'
      );
    }
    
    setFilteredTeachers(result);
  }, [searchTerm, statusFilter, teachers]);

  const handleAddTeacher = () => {
    setEditingTeacher(null);
    setIsFormOpen(true);
    setError(null);
  };

  const handleEditTeacher = (teacher) => {
    setEditingTeacher(teacher);
    setIsFormOpen(true);
    setError(null);
  };

  const handleSaveTeacher = async (formData) => {
    try {
      setIsSaving(true);
      setError(null);
      
      const url = '/api/teacher';
      const method = editingTeacher ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${editingTeacher ? 'update' : 'create'} teacher`);
      }
       if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      const result = await response.json();
      
      if (result.success) {
        // Refresh the teacher list
        await fetchTeachers();
        setIsFormOpen(false);
        setEditingTeacher(null);
      } else {
        throw new Error(result.message || `Failed to ${editingTeacher ? 'update' : 'create'} teacher`);
      }
    } catch (error) {
      console.error('Error saving teacher:', error);
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (teacher) => {
    setDeletingTeacher(teacher);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTeacher) return;

    try {
      setIsDeleting(true);
      setError(null);
      const response = await fetch('/api/teacher', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: deletingTeacher.id }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete teacher');
      }
       if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      const result = await response.json();
      
      if (result.success) {
        // Refresh the teacher list
        await fetchTeachers();
        setIsDeleteDialogOpen(false);
        setDeletingTeacher(null);
      } else {
        throw new Error(result.message || 'Failed to delete teacher');
      }
    } catch (error) {
      console.error('Error deleting teacher:', error);
      setError(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setDeletingTeacher(null);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTeacher(null);
    setError(null);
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
        <h2 className="text-2xl font-bold text-[#5C4D82]">Teacher Management</h2>
        <p className="text-gray-600">Manage all teachers in the institution</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <AlertCircle size={20} className="mr-2" />
          <p>{error}</p>
        </div>
      )}

      {/* Action Bar */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              />
            </div>
            
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={handleAddTeacher}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] transition-colors"
            >
              <Plus size={16} className="mr-2" />
              Add Teacher
            </button>
          </div>
        </div>
      </div>

      {/* Teachers Grid */}
      {filteredTeachers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map(teacher => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              onEdit={handleEditTeacher}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <User size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No teachers found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria' 
              : 'Get started by adding your first teacher'
            }
          </p>
          {(searchTerm || statusFilter !== 'all') ? (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
              className="px-4 py-2 text-[#5C4D82] hover:bg-[#5C4D82] hover:text-white rounded-lg border border-[#5C4D82] transition-colors"
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={handleAddTeacher}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] transition-colors mx-auto"
            >
              <Plus size={16} className="mr-2" />
              Add Teacher
            </button>
          )}
        </div>
      )}

      {/* Teacher Form Modal */}
      <TeacherForm
        teacher={editingTeacher}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveTeacher}
        isLoading={isSaving}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${deletingTeacher?.first_name} ${deletingTeacher?.last_name}? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}