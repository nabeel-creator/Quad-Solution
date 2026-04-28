import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAdminStore } from '../../store/adminStore';
import { Select } from '../../components/ui/Forms';
import Button from '../../components/ui/Button';
import StatusChip from '../../components/ui/StatusChip';
import api from '../../services/api';

export default function ApplicationReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const { staff, fetchStaff, assignApplications } = useAdminStore();
  
  // States for modals
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showDenyModal, setShowDenyModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    const fetchAppDetail = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/applications/${id}/`);
        setApp(res.data);
        if (res.data.documents?.length > 0) {
          setSelectedDoc(res.data.documents[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAppDetail();
  }, [id]);

  const handleUpdateStatus = async (status, notes) => {
    try {
      const res = await api.patch(`/applications/${id}/review-status/`, { status, notes });
      setApp(res.data);
      setShowApproveModal(false);
      setShowDenyModal(false);
      setReviewNotes('');
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status');
    }
  };

  const handleVerifyDoc = async (docId, verification_status) => {
    try {
      const res = await api.patch(`/documents/${docId}/verify/`, { verification_status });
      setApp({
        ...app,
        documents: app.documents.map(d => d.id === docId ? res.data : d)
      });
      if (selectedDoc?.id === docId) {
        setSelectedDoc(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = async (userId) => {
    if (!userId) return;
    const res = await assignApplications([id], userId);
    if (res.success) {
      const updatedAppRes = await api.get(`/applications/${id}/`);
      setApp(updatedAppRes.data);
    } else {
      alert(res.error || 'Failed to assign application');
    }
  };

  if (isLoading) return <div className="p-20 text-center animate-pulse italic">Loading application details...</div>;
  if (!app) return <div className="p-20 text-center">Application not found.</div>;

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col -m-6">
      {/* Top Header/Breadcrumb */}
      <div className="bg-surface border-b-[0.5px] border-border2 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/queue')} className="text-ink3 hover:text-ink text-[12px]">← Back to Queue</button>
          <div className="h-4 w-[0.5px] bg-border2"></div>
          <h2 className="text-[14px] font-medium text-ink">{app.provider_name} &middot; <span className="font-mono text-ink3">{app.tracking_id}</span></h2>
          <StatusChip status={app.status_display} />
        </div>
        <div className="flex items-center gap-3">
           <div className="text-[11px] text-ink3 mr-2">Assigned: </div>
           <select 
             className="bg-surface-2 border-[0.5px] border-border2 rounded px-2 py-1 text-[11px] font-medium text-ink outline-none mr-4"
             value={app.assigned_to || ''}
             onChange={(e) => handleAssign(e.target.value)}
           >
             <option value="">Unassigned</option>
             {staff.map(u => (
               <option key={u.id} value={u.id}>{u.full_name}</option>
             ))}
           </select>
           <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                api.downloadFile(`/applications/${id}/export/pdf/`, `Board_Report_${app.tracking_id}.pdf`);
              }}
           >
              Download Board Report
           </Button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Panel: Application Details (45%) */}
        <div className="w-[45%] border-r-[0.5px] border-border2 bg-surface-2 overflow-y-auto p-6 flex flex-col gap-8">
           
           {/* Section: Profile */}
           <section>
              <h3 className="text-[11px] font-bold text-ink3 uppercase tracking-widest mb-4">Provider Information</h3>
              <div className="bg-surface rounded-lg border-[0.5px] border-border2 p-5 grid grid-cols-2 gap-y-4 gap-x-6">
                 <div>
                    <div className="text-[10px] text-ink3 mb-1">NPI Number</div>
                    <div className="text-[13px] font-mono font-medium text-ink">{app.provider_details?.npi_number}</div>
                 </div>
                 <div>
                    <div className="text-[10px] text-ink3 mb-1">Board Certified</div>
                    <div className="text-[13px] font-medium text-ink">{app.provider_details?.board_certified ? 'Yes' : 'No'}</div>
                 </div>
                 <div className="col-span-2">
                    <div className="text-[10px] text-ink3 mb-1">Specialty</div>
                    <div className="text-[13px] font-medium text-ink">{app.provider_details?.specialty}</div>
                 </div>
              </div>
           </section>

           {/* Section: Document Checklist */}
           <section>
              <h3 className="text-[11px] font-bold text-ink3 uppercase tracking-widest mb-4">Verification Checklist</h3>
              <div className="flex flex-col gap-2">
                 {app.documents?.map(doc => (
                    <div 
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc)}
                      className={`flex items-center justify-between p-3 rounded-lg border-[0.5px] cursor-pointer transition-all
                        ${selectedDoc?.id === doc.id ? 'bg-surface border-accent shadow-sm ring-1 ring-accent/20' : 'bg-surface-3 border-transparent hover:border-border2'}
                      `}
                    >
                       <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] 
                            ${doc.verification_status === 'approved' ? 'bg-accent2 text-white' : 
                              doc.verification_status === 'rejected' ? 'bg-danger text-white' : 'bg-surface border-[1px] border-border2 text-ink3'}
                          `}>
                             {doc.verification_status === 'approved' ? '✓' : doc.verification_status === 'rejected' ? '✕' : ''}
                          </div>
                          <div>
                            <div className="text-[12px] font-medium text-ink">{doc.document_type_display}</div>
                            <div className="text-[10px] text-ink3">{doc.file_name}</div>
                          </div>
                       </div>
                       <div className="text-[10px] font-medium uppercase tracking-tighter">
                          {doc.verification_status_display}
                       </div>
                    </div>
                 ))}
              </div>
           </section>

           {/* Section: History */}
           <section className="mt-auto">
              <h3 className="text-[11px] font-bold text-ink3 uppercase tracking-widest mb-4">Status History</h3>
              <div className="flex flex-col gap-4 border-l-[0.5px] border-border2 ml-2 pl-6 pb-4">
                 {app.status_history?.map(item => (
                    <div key={item.id} className="relative">
                       <div className="absolute -left-[27.5px] top-1 w-2.5 h-2.5 rounded-full bg-border2 ring-4 ring-surface-2"></div>
                       <div className="text-[12px] font-medium text-ink">{item.new_status}</div>
                       <div className="text-[10px] text-ink3">{new Date(item.created_at).toLocaleString()} &middot; {item.changed_by_name}</div>
                       {item.notes && <div className="mt-1.5 p-2 bg-surface border-[0.5px] border-border2 rounded text-[11.5px] text-ink2 italic">"{item.notes}"</div>}
                    </div>
                 ))}
              </div>
           </section>
        </div>

        {/* Right Panel: Document Viewer (55%) */}
        <div className="flex-1 bg-ink/50 flex flex-col">
           {selectedDoc ? (
             <>
               <div className="bg-surface border-b-[0.5px] border-border2 px-5 py-3 flex items-center justify-between">
                  <div className="text-[13px] font-medium text-ink">{selectedDoc.document_type_display}</div>
                  <div className="flex items-center gap-2">
                     <Button size="sm" variant="outline" onClick={() => handleVerifyDoc(selectedDoc.id, 'rejected')}>Reject</Button>
                     <Button size="sm" variant="primary" className="bg-accent2 hover:bg-accent2/90" onClick={() => handleVerifyDoc(selectedDoc.id, 'approved')}>Approve Document</Button>
                  </div>
               </div>
               <div className="flex-1 overflow-hidden relative">
                  <iframe 
                    src={selectedDoc.file?.replace(/^https?:\/\/[^\/]+/, '')} 
                    className="w-full h-full border-none bg-white font-sans text-ink"
                    title="Document Viewer"
                  />
               </div>
             </>
           ) : (
             <div className="flex-1 flex items-center justify-center text-white/50 italic text-[14px]">
               No document selected for preview.
             </div>
           )}
        </div>
      </div>

      {/* Fixed Bottom Decision Bar */}
      <div className="bg-surface border-t-[0.5px] border-border2 p-4 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setShowDenyModal(true)} className="text-danger hover:bg-danger/5">Deny Application</Button>
            <Button variant="outline" onClick={() => handleUpdateStatus('pending_info', 'Admin requested more info')}>Request Information</Button>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-[11px] text-ink3 mr-2">Ready to move forward?</div>
             <Button variant="primary" size="lg" onClick={() => setShowApproveModal(true)}>Final Approval</Button>
          </div>
      </div>

      {/* Simple Approval Modal Container (using absolute for now to keep it in one file) */}
      {(showApproveModal || showDenyModal) && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
           <div className="bg-surface rounded-xl shadow-2xl border-[0.5px] border-border2 max-w-md w-full p-8 animate-in fade-in zoom-in-95">
              <h2 className="text-[20px] font-medium text-ink mb-2">{showApproveModal ? 'Approve' : 'Deny'} Application</h2>
              <p className="text-[13px] text-ink3 mb-6">Provide internal notes regarding this decision. These will be logged in the permanent status history.</p>
              
              <textarea 
                className="w-full h-32 bg-surface-2 border-[0.5px] border-border2 rounded-lg p-3 text-[13px] font-sans focus:outline-none focus:ring-1 focus:ring-accent mb-6"
                placeholder="Enter review notes here..."
                value={reviewNotes}
                onChange={e => setReviewNotes(e.target.value)}
              />

              <div className="flex items-center justify-end gap-3">
                 <Button variant="ghost" onClick={() => { setShowApproveModal(false); setShowDenyModal(false); }}>Cancel</Button>
                 <Button 
                    variant="primary" 
                    className={showDenyModal ? 'bg-danger hover:bg-danger/90' : ''}
                    onClick={() => handleUpdateStatus(showApproveModal ? 'approved' : 'denied', reviewNotes)}
                 >
                    Confirm {showApproveModal ? 'Approval' : 'Denial'}
                 </Button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
