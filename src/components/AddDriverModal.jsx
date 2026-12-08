import { useState } from 'react';
import { User, Smartphone, Car, CircleCheck } from 'lucide-react';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import SegmentedControl from './SegmentedControl';
import { shifts } from '../data/drivers';

const emptyForm = { name: '', phone: '', vehicle: '', plate: '', shift: 'MORNING' };

// Same invite code every time for the same phone, so the link does not change
// while the modal is open. Shape matches the Figma sample: 4 characters, dash, 2.
function inviteCode(seed) {
  let hash = 7;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 2176782336;
  const code = hash.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export default function AddDriverModal({ open, onClose, onInvite }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [copied, setCopied] = useState(false);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const close = () => {
    onClose?.();
    setSent(null);
    setForm(emptyForm);
    setErrors({});
    setCopied(false);
  };

  const send = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Enter the driver name';
    if (!form.phone.trim()) next.phone = 'Enter the mobile number';
    setErrors(next);
    if (Object.keys(next).length) return;

    const link = `driveguard.app/join/${inviteCode(form.phone.trim())}`;
    setSent({ ...form, link });
    onInvite?.({ ...form, link });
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
            <h2 className="text-h3 text-primary">Invite sent to {sent.name}</h2>
            <p className="text-body-sm text-secondary">
              She’ll get an SMS with a link to install Drive Guard. She shows as “Invite pending” in Drivers until she finishes setup.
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

        <div className="flex justify-end gap-sm">
          <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
          <Button type="submit">Send invite</Button>
        </div>
      </form>
    </Modal>
  );
}
