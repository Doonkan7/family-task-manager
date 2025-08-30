/*
 * Файл: src/components/Invitations.jsx
 * Назначение: Управление приглашениями в семью
 *
 * Функции:
 * - Просмотр отправленных приглашений
 * - Отправка новых приглашений
 * - Отмена приглашений
 * - Отслеживание статуса приглашений
 *
 * Зависимости:
 * - supabase для работы с БД
 * - framer-motion для анимаций
 */


import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import { supabase } from '../lib/supabase';

export default function Invitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewInvite, setShowNewInvite] = useState(false);
  const [newInviteEmail, setNewInviteEmail] = useState('');
  const [newInviteType, setNewInviteType] = useState('adult');
  const [user, setUser] = useState(null);
  const [family, setFamily] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [_activeCategory, _setActiveCategory] = useState(null);
  const [inviteLink, setInviteLink] = useState('');
  const [recordedInvitations, setRecordedInvitations] = useState(new Set());

  const generateQRCode = useCallback(async () => {
    if (!family?.family_id) return;
    try {
      const url = await QRCode.toDataURL(`family://invite/${family.family_id}`, {
        width: 200,
        margin: 2,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      });
      setQrDataUrl(url);
    } catch (error) {
      console.error('Ошибка генерации QR-кода:', error);
    }
  }, [family?.family_id]);

  useEffect(() => {
    fetchUserAndInvitations();
  }, []);

  useEffect(() => {
    if (family?.family_id) {
      setInviteLink(`https://familytask.ru/invite/${family.family_id}`);
      if (!qrDataUrl) {
        generateQRCode();
      }
    }
  }, [family?.family_id, generateQRCode, qrDataUrl]);

  const fetchUserAndInvitations = async () => {
    try {
      // Получаем текущего пользователя
      const { data: { user: authUser } } = await supabase.auth.getUser();
      setUser(authUser);

      if (!authUser) return;

      // Получаем данные пользователя
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (userData?.family_id) {
        // Получаем информацию о семье
        const { data: familyData } = await supabase
          .from('families')
          .select('*')
          .eq('family_id', userData.family_id)
          .single();

        setFamily(familyData);

        // Получаем приглашения семьи
        const { data: invitationsData } = await supabase
          .from('invitations')
          .select('*')
          .eq('family_id', userData.family_id)
          .order('created_at', { ascending: false });

        setInvitations(invitationsData || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки приглашений:', error);
    } finally {
      setLoading(false);
    }
  };


  const sendInvitation = async () => {
    if (!newInviteEmail || !family) return;

    try {
      // Проверяем, не отправляли ли уже приглашение этому email
      const existingInvite = invitations.find(inv => inv.invitee_email === newInviteEmail);
      if (existingInvite && existingInvite.status === 'pending') {
        alert('Приглашение этому email уже отправлено и ожидает ответа');
        return;
      }

      // Создаем новое приглашение
      const invitationLink = `https://familytask.ru/invite/${family.family_id}?email=${encodeURIComponent(newInviteEmail)}`;

      const { data: newInvitation, error } = await supabase
        .from('invitations')
        .insert([{
          inviter_id: user.id,
          invitee_email: newInviteEmail,
          family_id: family.family_id,
          invitation_type: newInviteType,
          invitation_method: 'link',
          status: 'pending',
          invitation_link: invitationLink
        }])
        .select()
        .single();

      if (error) throw error;

      // Обновляем список приглашений
      setInvitations([newInvitation, ...invitations]);

      // Очищаем форму
      setNewInviteEmail('');
      setNewInviteType('adult');
      setShowNewInvite(false);

      alert('Приглашение отправлено!');
    } catch (error) {
      console.error('Ошибка отправки приглашения:', error);
      alert('Ошибка отправки приглашения: ' + error.message);
    }
  };

  const recordInvitation = async (method, category) => {
    if (!user || !family) return;
    const invitationKey = `${method}-${category}`;
    if (recordedInvitations.has(invitationKey)) return;
    try {
      const { error } = await supabase
        .from('invitations')
        .insert([{
          inviter_id: user.id,
          invitee_email: null, // Для QR приглашений email неизвестен
          family_id: family.family_id,
          invitation_type: category,
          invitation_method: method,
          status: 'generated',
          invitation_link: method === 'link' ? inviteLink : null,
          qr_code_data: method === 'qr' ? qrDataUrl : null
        }])
        .select()
        .single();
      if (error) {
        console.error('Ошибка записи приглашения:', error);
        return;
      }
      setRecordedInvitations(prev => new Set([...prev, invitationKey]));
      console.log(`Приглашение записано: ${method} для ${category}`);
    } catch (error) {
      console.error('Ошибка при записи приглашения:', error);
    }
  };

  const cancelInvitation = async (invitationId) => {
    if (!confirm('Вы уверены, что хотите отменить это приглашение?')) return;

    try {
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'cancelled' })
        .eq('id', invitationId);

      if (error) throw error;

      // Обновляем статус в списке
      setInvitations(invitations.map(inv =>
        inv.id === invitationId ? { ...inv, status: 'cancelled' } : inv
      ));

      alert('Приглашение отменено');
    } catch (error) {
      console.error('Ошибка отмены приглашения:', error);
      alert('Ошибка отмены приглашения');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'accepted': return 'Accepted';
      case 'rejected': return 'Rejected';
      case 'expired': return 'Expired';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div>Loading...</div>
      </div>
    );
  }

  const _copyLink = async (category) => {
    navigator.clipboard.writeText(inviteLink);
    await recordInvitation('link', category);
    alert('Ссылка скопирована!');
  };

  const _handleQRClick = async (category) => {
    _setActiveCategory(category);
    await recordInvitation('qr', category);
  };

  const _downloadQR = () => {
    if (!qrDataUrl) return;

    const link = document.createElement('a');
    link.download = `qr-invite-${family?.family_id}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-pixel text-minecraft-green">📨 Управление приглашениями</h2>
        <button
          onClick={() => setShowNewInvite(true)}
          className="px-4 py-2 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          ➕ Новое приглашение
        </button>
      </div>

      {/* Форма нового приглашения */}
      <AnimatePresence>
        {showNewInvite && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white p-6 rounded-lg shadow mb-6"
          >
            <h3 className="text-lg font-semibold mb-4">Отправить новое приглашение</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email адрес</label>
                <input
                  type="email"
                  value={newInviteEmail}
                  onChange={(e) => setNewInviteEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Тип приглашения</label>
                <select
                  value={newInviteType}
                  onChange={(e) => setNewInviteType(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="adult">Взрослый</option>
                  <option value="child">Ребенок</option>
                </select>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={sendInvitation}
                  disabled={!newInviteEmail}
                  className={`px-4 py-2 bg-minecraft-green text-white rounded hover:bg-green-600 disabled:opacity-50`}
                >
                  Отправить приглашение
                </button>
                <button
                  onClick={() => setShowNewInvite(false)}
                  className={`px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400`}
                >
                  Отмена
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Список приглашений */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Отправленные приглашения</h3>
          <p className="text-sm text-gray-600">История приглашений в вашу семью</p>
        </div>

        {invitations.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="text-4xl mb-2">📭</div>
            <p>Пока нет отправленных приглашений</p>
            <p className="text-sm">Нажмите "Новое приглашение" чтобы пригласить кого-то</p>
          </div>
        ) : (
          <div className="divide-y">
            {invitations.map((invitation) => (
              <motion.div
                key={invitation.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 hover:bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-medium">{invitation.invitee_email}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invitation.status)}`}>
                        {getStatusText(invitation.status)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {invitation.invitation_type === 'adult' ? '👨 Взрослый' : '👦 Ребенок'}
                      </span>
                    </div>

                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Отправлено: {new Date(invitation.created_at).toLocaleDateString('ru-RU')}</p>
                      {invitation.expires_at && (
                        <p>Истекает: {new Date(invitation.expires_at).toLocaleDateString('ru-RU')}</p>
                      )}
                      {invitation.accepted_at && (
                        <p>Принято: {new Date(invitation.accepted_at).toLocaleDateString('ru-RU')}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {invitation.invitation_link && (
                      <button
                        onClick={() => navigator.clipboard.writeText(invitation.invitation_link)}
                        className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        📋 Копировать ссылку
                      </button>
                    )}

                    {invitation.status === 'pending' && (
                      <button
                        onClick={() => cancelInvitation(invitation.id)}
                        className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        ❌ Отменить
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
