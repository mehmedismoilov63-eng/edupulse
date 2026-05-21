'use client';
import { useModals } from '@/lib/modal-store';
import { CreateStudentModal } from '@/components/modals/create-student-modal';
import { CreateTeacherModal } from '@/components/modals/create-teacher-modal';
import { CreateParentModal } from '@/components/modals/create-parent-modal';
import { CreateGroupModal } from '@/components/modals/create-group-modal';
import { CreateTaskModal } from '@/components/modals/create-task-modal';
import { CreateCenterModal } from '@/components/modals/create-center-modal';

/**
 * Hamma create modal'larini bitta joyda mount qiladi. AppShell pastida
 * render qilinadi → har bir sahifada `useModals.getState().open('...')`
 * orqali ochish mumkin.
 */
export function GlobalModals() {
  const active = useModals((s) => s.active);
  const close  = useModals((s) => s.close);

  return (
    <>
      <CreateStudentModal open={active === 'student'} onClose={close} />
      <CreateTeacherModal open={active === 'teacher'} onClose={close} />
      <CreateParentModal  open={active === 'parent'}  onClose={close} />
      <CreateGroupModal   open={active === 'group'}   onClose={close} />
      <CreateTaskModal    open={active === 'task'}    onClose={close} />
      <CreateCenterModal  open={active === 'center'}  onClose={close} />
    </>
  );
}
