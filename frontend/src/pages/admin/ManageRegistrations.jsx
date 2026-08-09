import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Check, X, Eye, Trash2, Link2 } from 'lucide-react';
import { getRegistrations, updateRegistrationStatus, deleteRegistration } from '../../services/registrationService';
import { fileUrl } from '../../utils/fileUrl';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Spinner from '../../components/Spinner';

const statusColors = { Pending: 'bg-yellow-500/20 text-yellow-600', Approved: 'bg-green-500/20 text-green-600', Rejected: 'bg-red-500/20 text-red-600' };

const ManageRegistrations = () => {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [viewing, setViewing] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = () => {
    setLoading(true);
    getRegistrations({ status: status || undefined, limit: 100 }).then(({ data }) => setRegs(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, [status]);

  const openView = (r) => { setViewing(r); setReviewNote(r.reviewNote || ''); };

  const handleStatus = async (id, newStatus) => {
    try {
      await updateRegistrationStatus(id, { status: newStatus, reviewNote });
      toast.success(
        newStatus === 'Approved' ? 'Approved — player profile created and linked automatically' : `Application ${newStatus.toLowerCase()}`
      );
      load();
      setViewing(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRegistration(confirmDelete._id);
      toast.success('Deleted');
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  return (
    <div>
      <h1 className="section-title">Club Applications</h1>

      <div className="mt-4 flex gap-2">
        {['', 'Pending', 'Approved', 'Rejected'].map((s) => (
          <button key={s || 'all'} onClick={() => setStatus(s)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${status === s ? 'bg-gold text-white' : 'border border-neutral-700 text-neutral-300 hover:border-gold'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <Spinner full /> : (
        <div className="mt-6 overflow-x-auto card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400">
                <th className="py-2 pr-4">Applicant</th>
                <th className="py-2 pr-4">Playing Role</th>
                <th className="py-2 pr-4">Applied</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r._id} className="border-b border-neutral-900">
                  <td className="py-2 pr-4">
                    {r.fullName}
                    <div className="text-xs text-neutral-500">{r.user?.email}</div>
                  </td>
                  <td className="py-2 pr-4">{r.playingRole}</td>
                  <td className="py-2 pr-4">{format(new Date(r.createdAt), 'dd MMM yyyy')}</td>
                  <td className="py-2 pr-4">
                    <span className={`badge ${statusColors[r.status]}`}>{r.status}</span>
                    {r.linkedPlayer && <Link2 size={12} className="ml-1 inline text-green-600" />}
                  </td>
                  <td className="py-2 pr-4 text-right">
                    <button onClick={() => openView(r)} className="mr-2 text-blue-500 hover:text-blue-400"><Eye size={16} /></button>
                    <button onClick={() => setConfirmDelete(r)} className="text-red-500 hover:text-red-400"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {regs.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-neutral-500">No applications.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Application Details">
        {viewing && (
          <div className="space-y-2 text-sm text-neutral-300">
            {viewing.photo && <img src={fileUrl(viewing.photo)} className="mb-3 h-24 w-24 rounded-full object-cover" />}
            <p><strong>Name:</strong> {viewing.fullName}</p>
            <p><strong>DOB:</strong> {format(new Date(viewing.dob), 'dd MMM yyyy')}</p>
            <p><strong>Phone:</strong> {viewing.phone}</p>
            <p><strong>Email:</strong> {viewing.email}</p>
            <p><strong>Playing Role:</strong> {viewing.playingRole}</p>
            <p><strong>Batting Style:</strong> {viewing.battingStyle || 'N/A'}</p>
            <p><strong>Bowling Style:</strong> {viewing.bowlingStyle || 'N/A'}</p>
            <p><strong>Preferred Jersey #:</strong> {viewing.jerseyNumber || 'Not specified'}</p>
            {viewing.linkedPlayer && (
              <p className="flex items-center gap-1 text-green-600"><Link2 size={14} /> Linked to player profile</p>
            )}

            {viewing.status === 'Pending' && (
              <>
                <div className="pt-2">
                  <label className="label">Review Note (optional)</label>
                  <textarea rows="2" className="input" value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} />
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => handleStatus(viewing._id, 'Approved')} className="btn-primary flex-1"><Check size={16} /> Approve</button>
                  <button onClick={() => handleStatus(viewing._id, 'Rejected')} className="btn-danger flex-1"><X size={16} /> Reject</button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!confirmDelete} message={`Delete application from "${confirmDelete?.fullName}"?`} onConfirm={handleDelete} onCancel={() => setConfirmDelete(null)} />
    </div>
  );
};

export default ManageRegistrations;
