import { useState } from 'react';
import { User, Smartphone, Car, CircleCheck } from 'lucide-react';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import SegmentedControl from './SegmentedControl';
import { shifts } from '../data/drivers';
import { addDriver } from '../services/api';

const emptyForm = { name: '', phone: '', vehicle: '', plate: '', shift: 'MORNING' };



export default function AddDriverModal({ open, onClose, onInvite }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const close = () => {
    onClose?.();
    setSent(null);
    setForm(emptyForm);
    setErrors({});
    setCopied(false);
    setServerError('');
  };

  const send = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Enter the driver name';
    if (!form.phone.trim()) next.phone = 'Enter the mobile number';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const res = await addDriver({ ...form, name: form.name.trim(), phone: form.phone.trim() });
      const done = { ...form, link: res.inviteLink };
      setSent(done);
      onInvite?.(done);
    } catch (err) {
      if (err.code === 'PHONE_TAKEN') setErrors({ phone: err.message });
      else setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sent.link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (sent) {
    return (
      <Modal open={open} onClose={close} width="w-[480px]">
        <div className="flex flex-col items-center gap-lg p-xl text-center">
          <span className="grid place-items-center w-[40px] h-[40px] rounded-md bg-safe-subtle text-safe">
            <CircleCheck size={20} />
          </span>
          <div className="flex flex-col gap-xs">
            <h2 className="text-h3 text-primary">Invite created for {sent.name}</h2>
            <p className="text-body-sm text-secondary">
              Send them this link to install Drive Guard and finish setup. They show as Invite pending in Drivers until they do.
            </p>
          </div>
          <div className="flex items-center gap-sm w-full h-tap-large pl-md pr-2xs rounded-md border border-default bg-canvas/60">
            <p className="flex-1 min-w-0 text-left text-body-sm text-primary truncate">{sent.link}</p>
            <Button variant="secondary" onClick={copy} className="h-[40px] px-md shrink-0">
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-sm w-full">
            <Button variant="secondary" onClick={() => { setSent(null); setForm(emptyForm); setCopied(false); }}>
              Add another
            </Button>
            <Button onClick={close}>Done</Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={close}>
      <form onSubmit={send} className="flex flex-col gap-lg p-xl">
        <div className="flex flex-col gap-xs">
          <h2 className="text-h2 text-primary">Add a driver</h2>
          <p className="text-body-sm text-secondary">
            We’ll text them a link to install Drive Guard and finish setup on their phone.
          </p>
        </div>

        <div className="flex flex-col gap-md">
          <Input label="Full name" icon={User} placeholder="Driver name" value={form.name} onChange={set('name')} error={errors.name} />
          <Input label="Mobile number" icon={Smartphone} placeholder="+20 100 000 0000" value={form.phone} onChange={set('phone')} error={errors.phone} />
          <div className="grid grid-cols-2 gap-md">
            <Input label="Vehicle" icon={Car} placeholder="Hyundai Elantra" value={form.vehicle} onChange={set('vehicle')} />
            <Input label="Plate number" placeholder="XYZ 482" value={form.plate} onChange={set('plate')} />
          </div>
          <div className="flex flex-col gap-2xs">
            <span className="text-label text-primary">Shift</span>
            <SegmentedControl options={shifts} value={form.shift} onChange={(shift) => setForm((f) => ({ ...f, shift }))} stretch className="w-full" />
          </div>
        </div>

        {serverError && <p role="alert" className="text-caption text-danger">{serverError}</p>}

        <div className="flex justify-end gap-sm">
          <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
          <Button type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create invite'}</Button>
        </div>
      </form>
    </Modal>
  );
}
