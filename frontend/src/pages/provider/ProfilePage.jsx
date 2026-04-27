import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { FormGroup, Input, Select } from '../../components/ui/Forms';
import Button from '../../components/ui/Button';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { profile, fetchProfile, updateProfile, isLoadingProfile } = useProfileStore();
  const isProvider = user?.user_type === 'provider';

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } = useForm({
    defaultValues: {
      npi_number: '',
      caqh_id: '',
      specialty: '',
      sub_specialty: '',
      ssn: '',
      primary_practice_name: '',
      primary_practice_address: '',
      board_certified: 'false'
    }
  });

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Reset form when profile loads
  useEffect(() => {
    if (profile) {
      reset({
        npi_number: profile.npi_number || '',
        caqh_id: profile.caqh_id || '',
        specialty: profile.specialty || '',
        sub_specialty: profile.sub_specialty || '',
        ssn: profile.ssn || '',
        primary_practice_name: profile.primary_practice_name || '',
        primary_practice_address: profile.primary_practice_address || '',
        board_certified: profile.board_certified ? 'true' : 'false'
      });
    }
  }, [profile, reset]);

  const onSubmit = async (data) => {
    // Convert string 'true'/'false' back to boolean
    const submissionData = {
      ...data,
      board_certified: data.board_certified === 'true'
    };
    await updateProfile(submissionData);
    reset(data); // reset to new saved values
  };

  if (isLoadingProfile && !profile) {
    return <div className="p-6 text-ink3 text-[13px] animate-pulse">Loading profile data...</div>;
  }

  return (
    <div className="max-w-[1000px] mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
      {/* Left Sidebar Nav */}
      <div className="hidden lg:block">
        <div className="sticky top-6 flex flex-col gap-1">
          <div className="text-[10px] font-medium text-ink3 uppercase tracking-widest px-3 mb-2">Settings</div>
          <button className="text-left px-3 py-2 rounded-md bg-surface border-[0.5px] border-border2 text-accent text-[13px] font-medium shadow-sm cursor-pointer">
            Personal & Practice Info
          </button>
          <button className="text-left px-3 py-2 rounded-md text-[13px] text-ink2 hover:bg-surface border border-transparent cursor-pointer transition-colors">
            State Licenses (Coming Soon)
          </button>
          <button className="text-left px-3 py-2 rounded-md text-[13px] text-ink2 hover:bg-surface border border-transparent cursor-pointer transition-colors">
            Education (Coming Soon)
          </button>
        </div>
      </div>

      {/* Main Form Content */}
      <div>
        <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-6 md:p-8">
          <h2 className="text-[18px] font-medium text-ink mb-1">{isProvider ? 'Personal & Practice Info' : 'Admin Profile Info'}</h2>
          <p className="text-[13px] text-ink3 mb-8">
            {isProvider 
              ? 'Update your professional identifiers and primary practice details. This information auto-fills your credentialing applications.'
              : 'Update your administrative account details and practice management information.'}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {isProvider && (
              <div className="border-b-[0.5px] border-border2 pb-6">
                <h3 className="text-[14px] font-medium text-ink mb-4">Professional Identifiers</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormGroup label="NPI Number" error={errors.npi_number?.message}>
                    <Input 
                      {...register('npi_number', { 
                        pattern: { value: /^\d{10}$/, message: 'NPI must be exactly 10 digits' } 
                      })} 
                      placeholder="Enter 10-digit NPI" 
                    />
                  </FormGroup>
                  <FormGroup label="CAQH ID" error={errors.caqh_id?.message}>
                    <Input {...register('caqh_id')} placeholder="Enter CAQH Provider ID" />
                  </FormGroup>
                  <FormGroup label="Primary Specialty" error={errors.specialty?.message}>
                    <Input {...register('specialty')} placeholder="e.g. Family Medicine" />
                  </FormGroup>
                  <FormGroup label="Sub-specialty (Optional)">
                    <Input {...register('sub_specialty')} placeholder="e.g. Geriatrics" />
                  </FormGroup>
                  <FormGroup label="Board Certified">
                    <Select {...register('board_certified')}>
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </Select>
                  </FormGroup>
                  <FormGroup label="SSN" error={errors.ssn?.message}>
                    <Input {...register('ssn')} type="password" placeholder="XXX-XX-XXXX" />
                  </FormGroup>
                </div>
              </div>
            )}

            <div className="pb-2">
              <h3 className="text-[14px] font-medium text-ink mb-4">Primary Practice</h3>
              <div className="grid grid-cols-1 gap-4">
                <FormGroup label="Practice/Clinic Name">
                  <Input {...register('primary_practice_name')} placeholder="Enter legal practice name" />
                </FormGroup>
                <FormGroup label="Primary Address">
                  <Input {...register('primary_practice_address')} placeholder="Full physical address" />
                </FormGroup>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => reset()} disabled={!isDirty || isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!isDirty || isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
