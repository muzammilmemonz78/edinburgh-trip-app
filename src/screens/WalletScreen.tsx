import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Linking, Modal, TextInput, Alert,
} from 'react-native';
import { BOOKINGS, Booking, BookingType } from '../data/bookings';
import { loadBookings, saveBookings } from '../utils/storage';

const TYPE_ICONS: Record<BookingType, string> = {
  Flight: '✈️',
  Accommodation: '🏠',
  Activity: '🎫',
  Transport: '🚗',
};

const TYPE_COLORS: Record<BookingType, string> = {
  Flight: '#3b82f6',
  Accommodation: '#a855f7',
  Activity: '#f59e0b',
  Transport: '#22c55e',
};

export default function WalletScreen() {
  const [bookings, setBookings] = useState<Booking[]>(BOOKINGS);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<BookingType>('Activity');
  const [newDate, setNewDate] = useState('');
  const [newConfirmation, setNewConfirmation] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Load persisted custom bookings on mount
  useEffect(() => {
    loadBookings().then(custom => {
      if (custom.length > 0) {
        // Merge: base bookings + custom (avoid dupes by id)
        const baseIds = new Set(BOOKINGS.map(b => b.id));
        const extras = custom.filter(b => !baseIds.has(b.id));
        setBookings([...BOOKINGS, ...extras]);
      }
    });
  }, []);

  const openMaps = (booking: Booking) => {
    if (booking.address) {
      const query = encodeURIComponent(booking.address);
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    } else if (booking.lat && booking.lng) {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${booking.lat},${booking.lng}`);
    } else if (booking.title) {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.title + ' Edinburgh Scotland')}`);
    }
  };

  const openTicket = (url: string) => Linking.openURL(url);

  const addBooking = () => {
    if (!newTitle.trim()) {
      Alert.alert('Title required');
      return;
    }
    const b: Booking = {
      id: `b-custom-${Date.now()}`,
      type: newType,
      title: newTitle.trim(),
      date: newDate.trim() || 'TBC',
      confirmationNumber: newConfirmation.trim() || undefined,
      notes: newNotes.trim() || undefined,
    };
    const updated = [...bookings, b];
    setBookings(updated);
    // Persist only custom bookings
    const baseIds = new Set(BOOKINGS.map(x => x.id));
    saveBookings(updated.filter(x => !baseIds.has(x.id)));
    setNewTitle(''); setNewDate(''); setNewConfirmation(''); setNewNotes('');
    setShowAdd(false);
  };

  const sections: BookingType[] = ['Flight', 'Accommodation', 'Activity', 'Transport'];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {sections.map(section => {
          const items = bookings.filter(b => b.type === section);
          if (items.length === 0) return null;
          return (
            <View key={section} style={styles.section}>
              <Text style={styles.sectionTitle}>
                {TYPE_ICONS[section]} {section}s
              </Text>
              {items.map(item => (
                <TouchableOpacity key={item.id}
                  style={[styles.card, { borderLeftColor: TYPE_COLORS[section] }]}
                  onPress={() => openMaps(item)}
                  activeOpacity={0.7}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>
                  <Text style={styles.cardDate}>
                    {item.date}{item.time ? ` · ${item.time}` : ''}
                  </Text>
                  {item.address && (
                    <Text style={styles.cardAddress}>{item.address}</Text>
                  )}
                  {item.confirmationNumber && (
                    <Text style={styles.cardConf}>Conf: {item.confirmationNumber}</Text>
                  )}
                  {item.provider && (
                    <Text style={styles.cardProvider}>{item.provider}</Text>
                  )}
                  {item.notes && (
                    <Text style={styles.cardNotes}>{item.notes}</Text>
                  )}
                  <View style={styles.cardActions}>
                    {(item.lat || item.address) && (
                      <TouchableOpacity style={styles.actionBtn} onPress={() => openMaps(item)}>
                        <Text style={styles.actionText}>Navigate</Text>
                      </TouchableOpacity>
                    )}
                    {item.ticketUrl && (
                      <TouchableOpacity style={styles.actionBtn} onPress={() => openTicket(item.ticketUrl!)}>
                        <Text style={styles.actionText}>Open Ticket</Text>
                      </TouchableOpacity>
                    )}
                    {item.documentUrl && (
                      <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#22c55e33' }]}
                        onPress={() => Linking.openURL(item.documentUrl!)}>
                        <Text style={[styles.actionText, { color: '#22c55e' }]}>View PDF</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </ScrollView>

      {/* Add booking button */}
      <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
        <Text style={styles.addBtnText}>+ Add Booking</Text>
      </TouchableOpacity>

      {/* Add booking modal */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Booking</Text>

            <TextInput style={styles.input} placeholder="Title" placeholderTextColor="#666"
              value={newTitle} onChangeText={setNewTitle} />

            <View style={styles.typeRow}>
              {sections.map(t => (
                <TouchableOpacity key={t}
                  style={[styles.typePill, newType === t && styles.typePillActive]}
                  onPress={() => setNewType(t)}>
                  <Text style={[styles.typeText, newType === t && styles.typeTextActive]}>
                    {TYPE_ICONS[t]} {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput style={styles.input} placeholder="Date (e.g. 6 Aug 2026)"
              placeholderTextColor="#666" value={newDate} onChangeText={setNewDate} />

            <TextInput style={styles.input} placeholder="Confirmation number (optional)"
              placeholderTextColor="#666" value={newConfirmation} onChangeText={setNewConfirmation} />

            <TextInput style={[styles.input, { height: 60 }]} placeholder="Notes (optional)"
              placeholderTextColor="#666" value={newNotes} onChangeText={setNewNotes}
              multiline />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={addBooking}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  section: { marginTop: 16, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 10 },
  card: {
    backgroundColor: '#1a1a2e', borderRadius: 10, padding: 14,
    marginBottom: 10, borderLeftWidth: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#fff', flex: 1 },
  cardDate: { fontSize: 13, color: '#ff6b35', marginTop: 4 },
  cardAddress: { fontSize: 12, color: '#88ccff', marginTop: 3 },
  cardConf: { fontSize: 12, color: '#22c55e', marginTop: 3, fontFamily: 'monospace' },
  cardProvider: { fontSize: 12, color: '#888', marginTop: 2 },
  cardNotes: { fontSize: 12, color: '#aaa', marginTop: 4, lineHeight: 17 },
  cardActions: { flexDirection: 'row', marginTop: 10, gap: 8 },
  actionBtn: {
    backgroundColor: '#2d2d44', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 6,
  },
  actionText: { color: '#ff6b35', fontSize: 12, fontWeight: '600' },
  addBtn: {
    position: 'absolute', bottom: 20, left: 16, right: 16,
    backgroundColor: '#ff6b35', paddingVertical: 14, borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalOverlay: {
    flex: 1, backgroundColor: '#000000aa',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a2e', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 16 },
  input: {
    backgroundColor: '#2d2d44', borderRadius: 8, padding: 12,
    color: '#fff', fontSize: 14, marginBottom: 12,
  },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12, gap: 6 },
  typePill: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14,
    backgroundColor: '#2d2d44',
  },
  typePillActive: { backgroundColor: '#ff6b35' },
  typeText: { fontSize: 12, color: '#aaa' },
  typeTextActive: { color: '#fff', fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 20 },
  cancelText: { color: '#888', fontSize: 14 },
  saveBtn: { backgroundColor: '#ff6b35', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 8 },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
