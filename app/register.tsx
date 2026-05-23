import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// export const unstable_settings = {
//   headerShown: false,
// };

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1208" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topSection}>
          <View style={styles.logoBox}>
            <FontAwesome5 name="qrcode" size={24} color="#7CB342" />
          </View>
          <Text style={styles.brand}>ScanDine</Text>
          <Text style={styles.stepText}>STEP 1 OF 2</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.createTitle}>Create Account</Text>
          <Text style={styles.createSubtitle}>Enter your details to begin your journey.</Text>

          <Text style={styles.sectionLabel}>FULL NAME</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Julianne Smith"
            placeholderTextColor="#8b8da0"
            style={styles.input}
          />

          <Text style={styles.sectionLabel}>PHONE NUMBER</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+1 (555) 000-0000"
            placeholderTextColor="#8b8da0"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <Text style={styles.sectionLabel}>EMAIL ADDRESS</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="julianne@example.com"
            placeholderTextColor="#8b8da0"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Create Account</Text>
          </TouchableOpacity>

          <Text style={styles.orText}>OR JOIN WITH</Text>
          <View style={styles.socialRow}>
            <TouchableOpacity style={[styles.socialButton, styles.googleButtonAlt]}>
              <Text style={styles.socialButtonTextBold}>GOOGLE</Text>
              <Text style={styles.socialButtonText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialButton, styles.appleButton]}>
              <Text style={styles.socialButtonTextBold}>iOS</Text>
              <Text style={styles.socialButtonText}>Apple</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.signInPrompt} onPress={() => router.push('/login')}>
            <Text style={styles.signInPromptText}>Already a user? Click here</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>© 2024 SCANDINE GASTRONOMY GROUP. ALL RIGHTS RESERVED</Text>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A1208',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    alignItems: 'center',
    backgroundColor: '#0A1208',
  },
  topSection: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  brand: {
    color: '#F0F7EE',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  stepText: {
    color: '#7CB342',
    fontSize: 12,
    letterSpacing: 1.5,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: 'rgba(124,179,66,0.06)',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 8,
    alignSelf: 'center',
  },
  createTitle: {
    color: '#F0F7EE',
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
  },
  createSubtitle: {
    color: '#A0B89A',
    fontSize: 14,
    marginBottom: 24,
  },
  sectionLabel: {
    color: '#7CB342',
    fontSize: 12,
    letterSpacing: 1.5,
    marginBottom: 12,
    fontWeight: '700',
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(124,179,66,0.06)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.15)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    color: '#F0F7EE',
    fontSize: 16,
    marginBottom: 20,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#2D5A27',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  orText: {
    color: '#A0B89A',
    fontSize: 12,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 18,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  googleButtonAlt: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  appleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  socialButtonTextBold: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  socialButtonText: {
    color: '#ffffff',
    fontSize: 12,
    marginTop: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  signInPrompt: {
    width: '100%',
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInPromptText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomText: {
    color: '#8e84a3',
    fontSize: 13,
  },
  bottomLink: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  footerText: {
    color: '#6B8A65',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 18,
    paddingHorizontal: 10,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: 32,
  },
});
