import { LoaderCircle, Shield, UserMinus, UserPlus, UsersRound, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar } from "../../components/Avatar";
import { getContacts } from "../contacts/contactsApi";
import { addGroupMembers, getGroupMembers, removeGroupMember, updateGroupAdmin, type GroupMember } from "./groupApi";

type GroupMembersPanelProps = { chatId: number; currentUserId: number; onClose: () => void };
const groupMembersKey = (chatId: number) => ["group-members", chatId];

export const GroupMembersPanel = ({ chatId, currentUserId, onClose }: GroupMembersPanelProps) => {
  const queryClient = useQueryClient();
  const members = useQuery({ queryKey: groupMembersKey(chatId), queryFn: () => getGroupMembers(chatId) });
  const contacts = useQuery({ queryKey: ["contacts"], queryFn: getContacts });
  const refresh = () => queryClient.invalidateQueries({ queryKey: groupMembersKey(chatId) });
  const add = useMutation({ mutationFn: (userId: number) => addGroupMembers(chatId, [userId]), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (userId: number) => removeGroupMember(chatId, userId), onSuccess: refresh });
  const changeAdmin = useMutation({ mutationFn: (userId: number) => updateGroupAdmin(chatId, userId), onSuccess: refresh });
  const currentMember = members.data?.find((member) => member.user_id === currentUserId);
  const isAdmin = Boolean(currentMember?.is_admin);
  const memberName = (member: GroupMember) => member.User?.full_name || member.User?.user_name || `User ${member.user_id}`;
  const memberIds = new Set(members.data?.map((member) => member.user_id));
  const addableContacts = contacts.data?.filter((contact) => !memberIds.has(contact.user_id)) || [];
  const confirmRemoval = (member: GroupMember) => window.confirm(member.user_id === currentUserId ? "Leave this group?" : `Remove ${memberName(member)} from this group?`) && remove.mutate(member.user_id);

  return <aside className="group-members-panel" aria-label="Group members"><header><div><UsersRound size={20} /><strong>Group members</strong></div><button type="button" aria-label="Close members" onClick={onClose}><X size={19} /></button></header>{members.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={18} /> Loading members</p> : null}{members.isError ? <p className="form-error">Group members could not be loaded.</p> : null}<section>{members.data?.map((member) => <article className="group-member" key={member.user_id}><Avatar name={memberName(member)} source={member.User?.profile_pic} size="small" /><span><strong>{memberName(member)}</strong><small>{member.is_admin ? "Admin" : "Member"}</small></span>{isAdmin && member.user_id !== currentUserId ? <div><button type="button" title={member.is_admin ? "Remove admin" : "Make admin"} onClick={() => changeAdmin.mutate(member.user_id)}><Shield size={16} /></button><button type="button" title="Remove member" onClick={() => confirmRemoval(member)}><UserMinus size={16} /></button></div> : null}{member.user_id === currentUserId ? <button type="button" className="leave-group" onClick={() => confirmRemoval(member)}>Leave</button> : null}</article>)}</section>{isAdmin && addableContacts.length ? <section className="group-add-members"><strong>Add contacts</strong>{addableContacts.map((contact) => <button type="button" key={contact.user_id} disabled={add.isPending} onClick={() => add.mutate(contact.user_id)}><UserPlus size={15} /> {contact.name || contact.user_name || "Contact"}</button>)}</section> : null}{add.error || remove.error || changeAdmin.error ? <p className="form-error">The group change could not be completed. Check your permissions and try again.</p> : null}</aside>;
};
