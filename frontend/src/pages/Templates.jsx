import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaPlus, FaTrash, FaEdit, FaFileAlt, FaTimes } from 'react-icons/fa';
import './Templates.css';

export default function Templates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null); // For Edit mode
    const [formData, setFormData] = useState({ title: '', body: '', category: 'transactional' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await api.get('templates/');
            setTemplates(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this template?')) return;
        try {
            await api.delete(`templates/${id}/`);
            fetchTemplates();
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({ title: template.title, body: template.body, category: template.category || 'transactional' });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditingTemplate(null);
        setFormData({ title: '', body: '', category: 'transactional' });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingTemplate) {
                await api.put(`templates/${editingTemplate.id}/`, formData);
            } else {
                await api.post('templates/', formData);
            }
            setShowModal(false);
            fetchTemplates();
        } catch (error) {
            alert('Failed to save template');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="content-area">
            <div className="page-header">
                <div>
                    <h2>Message Templates</h2>
                    <p>Manage and create reusable message templates</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <FaPlus /> New Template
                </button>
            </div>

            <div className="templates-grid">
                {loading ? (
                    <p>Loading...</p>
                ) : templates.length === 0 ? (
                    <div className="empty-state">
                        <FaFileAlt className="empty-icon" />
                        <h3>No templates yet</h3>
                        <p>Create your first template to get started.</p>
                        <button className="btn btn-primary" onClick={openAddModal}>create one now</button>
                    </div>
                ) : (
                    templates.map(template => (
                        <div key={template.id} className="template-card">
                            <div className="template-header">
                                <h3>{template.title}</h3>
                                <div className="template-actions">
                                    <button className="action-btn" onClick={() => handleEdit(template)} title="Edit">
                                        <FaEdit />
                                    </button>
                                    <button className="action-btn delete" onClick={() => handleDelete(template.id)} title="Delete">
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                            <div className="template-body">
                                {template.body}
                            </div>
                            <div className="template-footer">
                                <span className="media-badge">{template.category}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal">
                    <div className="modal-content large">
                        <div className="modal-header">
                            <h3>{editingTemplate ? 'Edit Template' : 'New Template'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-row">
                                    <div className="form-column">
                                        <div className="form-group">
                                            <label>Template Title</label>
                                            <input
                                                required
                                                value={formData.title}
                                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                                placeholder="e.g. Welcome Message"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Category</label>
                                            <select
                                                value={formData.category}
                                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                            >
                                                <option value="transactional">Transactional</option>
                                                <option value="marketing">Marketing</option>
                                                <option value="alert">Alert</option>
                                                <option value="otp">OTP</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Message Body</label>
                                            <textarea
                                                required
                                                rows={8}
                                                value={formData.body}
                                                onChange={e => setFormData({ ...formData, body: e.target.value })}
                                                placeholder="Hello {{name}}, welcome to our platform!"
                                            />
                                            <small>Use variables like {'{{name}}'} for dynamic content.</small>
                                        </div>
                                    </div>

                                    {/* Preview Section */}
                                    <div className="form-column preview-section">
                                        <h4>Preview</h4>
                                        <div className="preview-box">
                                            {formData.body || 'Start typing to see preview...'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Saving...' : 'Save Template'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
