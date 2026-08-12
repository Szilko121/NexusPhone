import { useMemo, type ReactNode } from "react";

import { SettingsProvider, useSettingsStore } from "./stores/settingsStore";
import { PhoneCoreProvider, usePhoneCoreStore } from "./stores/phoneCoreStore";
import { ContactsProvider, useContactsStore } from "./stores/contactsStore";
import { CallsProvider, useCallsStore } from "./stores/callsStore";
import { MessagesProvider, useMessagesStore } from "./stores/messagesStore";
import { NotificationsProvider, useNotificationsStore } from "./stores/notificationsStore";
import { GalleryProvider, useGalleryStore } from "./stores/galleryStore";
import { AppsProvider, useAppsStore } from "./stores/appsStore";
import { BankProvider, useBankStore } from "./stores/bankStore";

// Re-export individual stores
export { useSettingsStore } from "./stores/settingsStore";
export { usePhoneCoreStore } from "./stores/phoneCoreStore";
export { useContactsStore } from "./stores/contactsStore";
export { useCallsStore } from "./stores/callsStore";
export { useMessagesStore } from "./stores/messagesStore";
export { useNotificationsStore } from "./stores/notificationsStore";
export { useGalleryStore } from "./stores/galleryStore";
export { useAppsStore } from "./stores/appsStore";
export { useBankStore } from "./stores/bankStore";

/**
 * Master PhoneProvider wrapping all isolated sub-stores
 */
export function PhoneProvider({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <PhoneCoreProvider>
        <ContactsProvider>
          <CallsProvider>
            <MessagesProvider>
              <NotificationsProvider>
                <GalleryProvider>
                  <AppsProvider>
                    <BankProvider>{children}</BankProvider>
                  </AppsProvider>
                </GalleryProvider>
              </NotificationsProvider>
            </MessagesProvider>
          </CallsProvider>
        </ContactsProvider>
      </PhoneCoreProvider>
    </SettingsProvider>
  );
}

/**
 * Legacy unified hook aggregating individual sub-stores for backward compatibility
 */
export function usePhone() {
  const settings = useSettingsStore();
  const core = usePhoneCoreStore();
  const contacts = useContactsStore();
  const calls = useCallsStore();
  const messages = useMessagesStore();
  const notifications = useNotificationsStore();
  const gallery = useGalleryStore();
  const apps = useAppsStore();
  const bank = useBankStore();

  return useMemo(
    () => ({
      // Settings
      locale: settings.locale,
      setLocale: settings.setLocale,
      frameId: settings.frameId,
      setFrameId: settings.setFrameId,
      allowFrameChange: settings.allowFrameChange,
      setAllowFrameChange: settings.setAllowFrameChange,
      dark: settings.dark,
      setDark: settings.setDark,
      t: settings.t,

      // Quick Settings & Privacy
      airplaneMode: settings.airplaneMode,
      setAirplaneMode: settings.setAirplaneMode,
      dndMode: settings.dndMode,
      setDndMode: settings.setDndMode,
      soundMode: settings.soundMode,
      setSoundMode: settings.setSoundMode,
      brightness: settings.brightness,
      setBrightness: settings.setBrightness,
      nexusShare: settings.nexusShare,
      setNexusShare: settings.setNexusShare,
      notificationPrivacy: settings.notificationPrivacy,
      setNotificationPrivacy: settings.setNotificationPrivacy,

      // LB-Phone Settings Extensions
      wallpaper: settings.wallpaper,
      setWallpaper: settings.setWallpaper,
      lockWallpaper: settings.lockWallpaper,
      setLockWallpaper: settings.setLockWallpaper,
      ringtone: settings.ringtone,
      setRingtone: settings.setRingtone,
      notificationTone: settings.notificationTone,
      setNotificationTone: settings.setNotificationTone,
      ringtoneVolume: settings.ringtoneVolume,
      setRingtoneVolume: settings.setRingtoneVolume,
      notificationVolume: settings.notificationVolume,
      setNotificationVolume: settings.setNotificationVolume,
      phoneScale: settings.phoneScale,
      setPhoneScale: settings.setPhoneScale,
      pinCode: settings.pinCode,
      setPinCode: settings.setPinCode,
      streamerMode: settings.streamerMode,
      setStreamerMode: settings.setStreamerMode,
      openKeybind: settings.openKeybind,
      setOpenKeybind: settings.setOpenKeybind,
      isFiveMConnected: settings.isFiveMConnected,
      serverResourceName: settings.serverResourceName,

      // Phone Core
      locked: core.locked,
      lock: core.lock,
      unlock: core.unlock,
      currentApp: core.currentApp,
      appPayload: core.appPayload,
      openApp: core.openApp,
      closeApp: core.closeApp,
      phoneNumber: core.phoneNumber,
      setPhoneNumber: core.setPhoneNumber,
      pendingUnlockIntent: core.pendingUnlockIntent,
      setPendingUnlockIntent: core.setPendingUnlockIntent,
      activeConversationId: core.activeConversationId,
      setActiveConversationId: core.setActiveConversationId,

      // Contacts
      contacts: contacts.contacts,
      setContacts: contacts.setContacts,
      addContact: contacts.addContact,
      editContact: contacts.editContact,
      removeContact: contacts.removeContact,
      toggleFavorite: contacts.toggleFavorite,
      blockContact: contacts.blockContact,
      unblockContact: contacts.unblockContact,

      // Calls
      callHistory: calls.callHistory,
      setCallHistory: calls.setCallHistory,
      callState: calls.callState,
      startCall: calls.startCall,
      receiveCall: calls.receiveCall,
      answerCall: calls.answerCall,
      endCall: calls.endCall,

      // Messages
      conversations: messages.conversations,
      setConversations: messages.setConversations,
      sendMessage: messages.sendMessage,
      startConversation: messages.startConversation,
      startGroupConversation: messages.startGroupConversation,
      markRead: messages.markRead,
      addReaction: messages.addReaction,
      receiveIncomingMessage: messages.receiveIncomingMessage,

      // Notifications
      notifications: notifications.notifications,
      latestHeadsUp: notifications.latestHeadsUp,
      setNotifications: notifications.setNotifications,
      notify: notifications.notify,
      dismissNotification: notifications.dismissNotification,
      clearNotifications: notifications.clearNotifications,
      clearHeadsUp: notifications.clearHeadsUp,

      // Gallery
      photos: gallery.photos,
      setPhotos: gallery.setPhotos,
      addPhoto: gallery.addPhoto,
      deletePhoto: gallery.deletePhoto,

      // Apps
      installedApps: apps.apps,
      badges: apps.badges,
      setBadge: apps.setBadge,

      // Bank
      bankBalance: bank.balance,
      cashBalance: bank.cash,
      bankAccount: bank.bankAccount,
      bankTransactions: bank.transactions,
      setBankData: bank.setBankData,
      transferMoney: bank.transferMoney,
    }),
    [settings, core, contacts, calls, messages, notifications, gallery, apps, bank],
  );
}
