import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfileStore } from '../../../store/profileStore';
import { useApplicationStore } from '../../../store/applicationStore';
import { useDocumentStore } from '../../../store/documentStore';
import Button from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Forms';
import DocumentDropzone from '../../../components/ui/DocumentDropzone';

const STEPS = [
  { id: 1, label: 'Type' },
  { id: 2, label: 'Personal' },
  { id: 3, label: 'Professional' },
  { id: 4, label: 'Documents' },
  { id: 5, label: 'Review' },
];

export default function NewApplicationWizard() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [appType, setAppType] = useState('initial');
  
  const { profile, fetchProfile, isLoadingProfile } = useProfileStore();
  const { 
    currentApplication, createDraft, submitApplication, 
    clearCurrentApplication, isLoading: isAppLoading, error: appError 
  } = useApplicationStore();
  const { uploadDocument, uploadProgress, documents } = useDocumentStore();

  useEffect(() => {
    fetchProfile();
    clearCurrentApplication();
  }, [fetchProfile, clearCurrentApplication]);

  const handleNext = async () => {
    if (currentStep === 1) {
      // Create draft when leaving step 1
      if (!currentApplication) {
         await createDraft({ application_type: appType });
      }
    }
    if (currentStep < 5) {
      setCurrentStep(s => s + 1);
    } else {
      // Submit application
      if (currentApplication) {
        const res = await submitApplication(currentApplication.id);
        if (res.success) {
          navigate('/applications');
        }
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(s => s - 1);
    }
  };

  const renderStepList = () => {
    return (
      <div className="flex items-center gap-0 mb-8 sm:mb-12 overflow-x-auto pb-4">
        {STEPS.map((step, index) => {
          const isActive = currentStep === step.id;
          const isDone = currentStep > step.id;
          
          return (
            <div key={step.id} className="flex items-center flex-1 shrink-0 px-2 min-w-[100px]">
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-medium shrink-0 transition-colors
                  ${isDone ? 'bg-accent2 text-white' : 
                    isActive ? 'bg-accent text-white' : 
                    'bg-surface-3 text-ink3'}
                `}>
                  {isDone ? '✓' : step.id}
                </div>
                <div className={`text-[10px] sm:text-[11px] ${isActive ? 'text-ink font-medium' : 'text-ink3'}`}>
                  {step.label}
                </div>
              </div>
              {index < STEPS.length - 1 && (
                <div className="flex-1 h-[0.5px] bg-border2 mx-2 sm:mx-4 hidden xs:block"></div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-[800px] mx-auto pb-12">
      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-6 sm:p-8">
        
        {renderStepList()}

        <div className="min-h-[300px]">
          {currentStep === 1 && (
            <div className="max-w-sm">
              <h2 className="text-[18px] font-medium text-ink mb-2">Application Type</h2>
              <p className="text-[13px] text-ink3 mb-6">Select the type of credentialing application you wish to start.</p>
              <div className="space-y-4">
                <div className="text-[10px] text-ink3 uppercase tracking-widest mb-1">Type</div>
                <Select value={appType} onChange={e => setAppType(e.target.value)}>
                  <option value="initial">Initial Credentialing</option>
                  <option value="re_cred">Re-credentialing</option>
                  <option value="privileging">Privileging</option>
                </Select>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h2 className="text-[18px] font-medium text-ink mb-2">Personal Information</h2>
              <p className="text-[13px] text-ink3 mb-6">This information is pulled from your profile.</p>
              
              {isLoadingProfile ? (
                <div className="animate-pulse flex flex-col gap-4">
                  <div className="h-[20px] w-48 bg-surface-3 rounded"></div>
                  <div className="h-[20px] w-64 bg-surface-3 rounded"></div>
                </div>
              ) : profile ? (
                <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">First Name</div>
                    <div className="text-[13px] text-ink font-medium">{profile.first_name || '-'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">Last Name</div>
                    <div className="text-[13px] text-ink font-medium">{profile.last_name || '-'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">Email</div>
                    <div className="text-[13px] text-ink font-medium">{profile.email || '-'}</div>
                  </div>
                   <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">SSN</div>
                    <div className="text-[13px] text-ink font-medium">{profile.ssn ? 'XXX-XX-' + profile.ssn.slice(-4) : '-'}</div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h2 className="text-[18px] font-medium text-ink mb-2">Professional Information</h2>
              <p className="text-[13px] text-ink3 mb-6">Verify your professional identifiers.</p>
              
              {!isLoadingProfile && profile ? (
                <div className="grid grid-cols-2 gap-y-6 gap-x-4 border-[0.5px] border-border2 bg-surface-2 p-5 rounded-lg">
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">NPI Number</div>
                    <div className="text-[13px] font-mono text-ink bg-surface border-[0.5px] border-border2 px-2 py-1 rounded inline-block">{profile.npi_number || 'Missing'}</div>
                  </div>
                  <div>
                     <div className="text-[10px] text-ink3 uppercase mb-1">CAQH ID</div>
                    <div className="text-[13px] font-mono text-ink bg-surface border-[0.5px] border-border2 px-2 py-1 rounded inline-block">{profile.caqh_id || 'Missing'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">Primary Specialty</div>
                    <div className="text-[13px] text-ink font-medium">{profile.specialty || '-'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink3 uppercase mb-1">Board Certified</div>
                    <div className="text-[13px] text-ink flex items-center gap-2">
                       {profile.board_certified ? <span className="w-2 h-2 rounded-full bg-accent2"></span> : <span className="w-2 h-2 rounded-full bg-ink3"></span>}
                       {profile.board_certified ? 'Yes' : 'No'}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {currentStep === 4 && (
             <div>
              <h2 className="text-[18px] font-medium text-ink mb-2">Upload Documents</h2>
              <p className="text-[13px] text-ink3 mb-6">Please upload the required documentation for this application.</p>
              
              <DocumentDropzone 
                onDrop={async (files) => {
                  for (const file of files) {
                    await uploadDocument(file, 'other', currentApplication?.id);
                  }
                }} 
              />
              
              {/* Document List */}
              <div className="mt-6 space-y-2">
                {Object.entries(uploadProgress).map(([filename, progress]) => (
                   <div key={filename} className="bg-surface-2 border-[0.5px] border-border2 rounded-md p-3 flex items-center gap-3">
                      <div className="text-[16px]">⏳</div>
                      <div className="flex-1">
                        <div className="text-[12px] font-medium text-ink mb-1">{filename}</div>
                        <div className="h-[4px] bg-surface-3 rounded-full overflow-hidden">
                           <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>
                      <div className="text-[11px] text-ink3 w-8 text-right">{progress}%</div>
                   </div>
                ))}

                {documents.filter(d => d.application === currentApplication?.id).map((doc) => (
                  <div key={doc.id} className="bg-surface border-[0.5px] border-border2 rounded-md p-3 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="text-[16px]">📄</div>
                        <div>
                          <div className="text-[12px] font-medium text-ink">{doc.file_name}</div>
                          <div className="text-[10px] text-ink3">{doc.document_type_display} &middot; {new Date(doc.uploaded_at).toLocaleDateString()}</div>
                        </div>
                     </div>
                     <div className="text-[11px] text-accent font-medium px-2 py-1 bg-accent-soft rounded">Uploaded</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div>
              <div className="w-12 h-12 bg-accent2-soft rounded-full flex items-center justify-center mb-4 text-accent2 text-[20px]">✓</div>
              <h2 className="text-[18px] font-medium text-ink mb-2">Ready to Submit</h2>
              <p className="text-[13px] text-ink3 mb-6">Your application has been assembled and drafted successfully.</p>
              <div className="bg-surface-2 border-[0.5px] border-border2 rounded-lg p-5">
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <div className="text-[10px] text-ink3 uppercase mb-1">Application ID</div>
                      <div className="text-[13px] font-mono font-medium text-ink">{currentApplication?.tracking_id}</div>
                   </div>
                   <div>
                      <div className="text-[10px] text-ink3 uppercase mb-1">Type</div>
                      <div className="text-[13px] font-medium text-ink">{currentApplication?.application_type_display}</div>
                   </div>
                   <div>
                      <div className="text-[10px] text-ink3 uppercase mb-1">Documents Attached</div>
                      <div className="text-[13px] font-medium text-ink">{documents.filter(d => d.application === currentApplication?.id).length} files</div>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {appError && (
          <div className="mt-6 p-4 bg-danger-soft border-[0.5px] border-danger rounded-lg text-danger text-[13px]">
             {appError}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-6 border-t-[0.5px] border-border2 mt-8">
          <Button 
            variant="ghost" 
            onClick={currentStep === 1 ? () => navigate('/applications') : handleBack}
            disabled={isAppLoading}
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          <Button 
            variant="primary" 
            onClick={handleNext}
            disabled={isAppLoading}
          >
            {isAppLoading ? 'Processing...' : (currentStep === 5 ? 'Submit Application' : 'Continue')}
          </Button>
        </div>

      </div>
    </div>
  );
}
