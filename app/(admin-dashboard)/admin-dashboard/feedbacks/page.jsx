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
  ChevronDown,
  MoreVertical,
  ImageIcon,
  AlertCircle,
  Quote,
  Building,
  Briefcase
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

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

// Feedback Form Component (for Add/Edit)
const FeedbackForm = ({ feedback, isOpen, onClose, onSave, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    company: '',
    feedback: '',
    image: null
  });

  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (feedback) {
      setFormData({
        name: feedback.name || '',
        position: feedback.position || '',
        company: feedback.company || '',
        feedback: feedback.feedback || '',
        image: null
      });
      
      if (feedback.image) {
        setImagePreview(feedback.image);
      } else {
        setImagePreview('');
      }
    } else {
      setFormData({
        name: '',
        position: '',
        company: '',
        feedback: '',
        image: null
      });
      setImagePreview('');
    }
  }, [feedback]);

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
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.position.trim()) newErrors.position = 'Position is required';
    if (!formData.company.trim()) newErrors.company = 'Company is required';
    if (!formData.feedback.trim() || formData.feedback.trim().length < 10) 
      newErrors.feedback = 'Feedback must be at least 10 characters';
    // if (!formData.image && !feedback) newErrors.image = 'Image is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Create FormData to handle file upload
      const submitData = new FormData();
      
      submitData.append('name', formData.name);
      submitData.append('position', formData.position);
      submitData.append('company', formData.company);
      submitData.append('feedback', formData.feedback);
      
      if (formData.image) {
        submitData.append('image', formData.image);
      }

      // If editing, append the feedback ID
      if (feedback?.id) {
        submitData.append('id', feedback.id);
      }

      onSave(submitData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-[#5C4D82]">
            {feedback ? 'Edit Feedback' : 'Add New Feedback'}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position *
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                  errors.position ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.position && (
                <p className="text-red-500 text-xs mt-1">{errors.position}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company *
            </label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.company ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.company && (
              <p className="text-red-500 text-xs mt-1">{errors.company}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Feedback *
            </label>
            <textarea
              name="feedback"
              value={formData.feedback}
              onChange={handleChange}
              rows={4}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82] ${
                errors.feedback ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter feedback (minimum 10 characters)"
            />
            {errors.feedback && (
              <p className="text-red-500 text-xs mt-1">{errors.feedback}</p>
            )}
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
                  {feedback ? 'Update' : 'Add'} Feedback
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Feedback Card Component
const FeedbackCard = ({ feedback, onEdit, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-gray-300 mr-4">
            {feedback.image ? (
              <img 
                 src={feedback.image} 
                alt={feedback.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={20} className="text-gray-400" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-800">{feedback.name}</h3>
            <p className="text-gray-600 text-sm">{feedback.position}</p>
          </div>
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
                  onEdit(feedback);
                  setShowMenu(false);
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <Edit size={14} className="mr-2" />
                Edit
              </button>
              <button
                onClick={() => {
                  onDelete(feedback);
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
      
      <div className="flex items-center mb-3">
        <Building size={14} className="text-gray-500 mr-2" />
        <span className="text-sm text-gray-600">{feedback.company}</span>
      </div>
      
      <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-[#5C4D82]">
        <Quote size={16} className="text-[#5C4D82] mb-2" />
        <p className="text-gray-700 italic">"{feedback.feedback}"</p>
      </div>
      
      <div className="mt-4 text-xs text-gray-500">
        Added: {new Date(feedback.created_at).toLocaleDateString()}
      </div>
    </div>
  );
};

// Main Feedbacks Page Component
export default function FeedbacksPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [deletingFeedback, setDeletingFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  // Load feedbacks from API
  const fetchFeedbacks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/feedbacks');
      
       if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      if (!response.ok) {
        throw new Error(`Failed to fetch feedbacks: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setFeedbacks(result.data);
        setFilteredFeedbacks(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch feedbacks');
      }
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load feedbacks on component mount
  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // Filter feedbacks based on search
  useEffect(() => {
    let result = feedbacks;
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(feedback => 
        feedback.name.toLowerCase().includes(term) ||
        feedback.position.toLowerCase().includes(term) ||
        feedback.company.toLowerCase().includes(term) ||
        feedback.feedback.toLowerCase().includes(term)
      );
    }
    
    setFilteredFeedbacks(result);
  }, [searchTerm, feedbacks]);

  const handleAddFeedback = () => {
    setEditingFeedback(null);
    setIsFormOpen(true);
    setError(null);
  };

  const handleEditFeedback = (feedback) => {
    setEditingFeedback(feedback);
    setIsFormOpen(true);
    setError(null);
  };

  const handleSaveFeedback = async (formData) => {
    try {
      setIsSaving(true);
      setError(null);
      
      const url = '/api/feedbacks';
      const method = editingFeedback ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formData,
      });
        if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${editingFeedback ? 'update' : 'create'} feedback`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh the feedback list
        await fetchFeedbacks();
        setIsFormOpen(false);
        setEditingFeedback(null);
      } else {
        throw new Error(result.message || `Failed to ${editingFeedback ? 'update' : 'create'} feedback`);
      }
    } catch (error) {
      console.error('Error saving feedback:', error);
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (feedback) => {
    setDeletingFeedback(feedback);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingFeedback) return;

    try {
      setIsDeleting(true);
      setError(null);
      const response = await fetch('/api/feedbacks', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: deletingFeedback.id }),
      });
        if(response.status===401){
                router.push("/admin-auth-login")
                // localStorage.clear('adminToken')
                sessionStorage.clear('adminToken')
                return toast.info('Your session is expired. Please try to login again.')
              }
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete feedback');
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh the feedback list
        await fetchFeedbacks();
        setIsDeleteDialogOpen(false);
        setDeletingFeedback(null);
      } else {
        throw new Error(result.message || 'Failed to delete feedback');
      }
    } catch (error) {
      console.error('Error deleting feedback:', error);
      setError(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setDeletingFeedback(null);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingFeedback(null);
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
        <h2 className="text-2xl font-bold text-[#5C4D82]">Testimonials Management</h2>
        <p className="text-gray-600">Manage all customer testimonials and feedback</p>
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
                placeholder="Search testimonials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#5C4D82] focus:border-[#5C4D82]"
              />
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={handleAddFeedback}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] transition-colors"
            >
              <Plus size={16} className="mr-2" />
              Add Testimonial
            </button>
          </div>
        </div>
      </div>

      {/* Feedbacks Grid */}
      {filteredFeedbacks.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFeedbacks.map(feedback => (
            <FeedbackCard
              key={feedback.id}
              feedback={feedback}
              onEdit={handleEditFeedback}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <Quote size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No testimonials found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm
              ? 'Try adjusting your search criteria' 
              : 'Get started by adding your first testimonial'
            }
          </p>
          {searchTerm ? (
            <button
              onClick={() => setSearchTerm('')}
              className="px-4 py-2 text-[#5C4D82] hover:bg-[#5C4D82] hover:text-white rounded-lg border border-[#5C4D82] transition-colors"
            >
              Clear search
            </button>
          ) : (
            <button
              onClick={handleAddFeedback}
              className="flex items-center px-4 py-2 bg-[#5C4D82] text-white rounded-lg hover:bg-[#6B5B95] transition-colors mx-auto"
            >
              <Plus size={16} className="mr-2" />
              Add Testimonial
            </button>
          )}
        </div>
      )}

      {/* Feedback Form Modal */}
      <FeedbackForm
        feedback={editingFeedback}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveFeedback}
        isLoading={isSaving}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Testimonial"
        message={`Are you sure you want to delete the testimonial from ${deletingFeedback?.name}? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}