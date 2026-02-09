import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaPlus, FaTrash, FaEdit, FaSearch, FaUser, FaUsers, FaEnvelope, FaPhone, FaTimes } from 'react-icons/fa';
import './Customers.css';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '', tags: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await api.get('customers/');
            setCustomers(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
            // setCustomers([]); // Keep old data or empty?
        }
    };

    const handleDeleteClick = (customer) => {
        setSelectedCustomer(customer);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!selectedCustomer) return;
        setSubmitting(true);
        try {
            await api.delete(`customers/${selectedCustomer.id}/`);
            fetchCustomers();
            setShowDeleteModal(false);
            setSelectedCustomer(null);
        } catch (error) {
            alert('Failed to delete customer');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddClick = () => {
        setFormData({ name: '', phone: '', email: '', tags: '' });
        setShowAddModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        // Process tags
        const processedTags = formData.tags.split(',').map(t => t.trim()).filter(t => t);
        const payload = { ...formData, tags: processedTags };

        try {
            await api.post('customers/', payload);
            fetchCustomers();
            setShowAddModal(false);
        } catch (error) {
            alert('Failed to save customer');
        } finally {
            setSubmitting(false);
        }
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    // Filter customers
    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm) ||
        (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="content-area">
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h2>Customers</h2>
                    <p>Manage your customer database</p>
                </div>
                <div className="header-actions">
                    <button className="btn btn-primary" onClick={handleAddClick}>
                        <FaPlus /> New Customer
                    </button>
                    {/* Placeholder for export/import if needed */}
                    {/* <button className="btn btn-secondary">Import</button> */}
                </div>
            </div>

            {/* Search Bar */}
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search by name, phone, or email..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Stats Bar (Optional, matches CSS) */}
            <div className="stats-bar">
                <div className="stat">
                    <div className="stat-label">Total Customers</div>
                    <div className="stat-value">{customers.length}</div>
                </div>
                <div className="stat">
                    <div className="stat-label">Verified Numbers</div>
                    <div className="stat-value">{customers.length}</div> {/* Mock */}
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading customers...</p>
                </div>
            ) : filteredCustomers.length === 0 ? (
                <div className="no-data">
                    <div className="empty-icon"><FaUsers /></div>
                    <h3>No customers found</h3>
                    <p>Try adjusting your search or add a new customer.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Tags</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map(customer => (
                                <tr key={customer.id}>
                                    <td>
                                        <div className="customer-name">
                                            <div className="avatar">{getInitials(customer.name)}</div>
                                            <span>{customer.name}</span>
                                        </div>
                                    </td>
                                    <td>{customer.phone}</td>
                                    <td>{customer.email || '-'}</td>
                                    <td>
                                        <div className="tags">
                                            {customer.tags && customer.tags.length > 0 ? (
                                                customer.tags.map((tag, idx) => (
                                                    <span key={idx} className="tag">{tag}</span>
                                                ))
                                            ) : (
                                                <span className="no-tags">-</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="action-btn delete" onClick={() => handleDeleteClick(customer)} title="Delete">
                                                <FaTrash color="#e53e3e" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add Modal */}
            {showAddModal && (
                <div className="modal">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Add New Customer</h3>
                            <button className="close-btn" onClick={() => setShowAddModal(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        required
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="+1234567890"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="john@example.com"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Tags (comma separated)</label>
                                    <input
                                        value={formData.tags}
                                        onChange={e => setFormData({ ...formData, tags: e.target.value })}
                                        placeholder="vip, lead, new"
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Saving...' : 'Save Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedCustomer && (
                <div className="modal">
                    <div className="modal-content delete-modal">
                        <div className="modal-header">
                            <h3>Confirm Delete</h3>
                            <button className="close-btn" onClick={() => setShowDeleteModal(false)}><FaTimes /></button>
                        </div>
                        <div className="modal-body">
                            <div className="warning-text">This action cannot be undone.</div>
                            <p>Are you sure you want to delete <strong>{selectedCustomer.name}</strong>?</p>
                            <div className="customer-info">
                                <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
                                <p><strong>Email:</strong> {selectedCustomer.email || '-'}</p>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
                            <button className="btn btn-danger" onClick={confirmDelete} disabled={submitting}>
                                {submitting ? 'Deleting...' : 'Delete Customer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
