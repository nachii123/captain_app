import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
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
import { setLoggedIn } from './auth';

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOtp = () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    setPhone(cleaned);
    setOtpSent(true);
    Alert.alert('OTP sent', 'Enter the 6-digit OTP to continue. For testing use 565656.');
  };

  const handleVerifyOtp = () => {
    if (otp === '565656') {
      setLoggedIn(true);
      router.replace('/(tabs)/home');
    } else {
      Alert.alert('Invalid OTP', 'Please enter the correct 6-digit OTP.');
    }
  };

  const handleRegisterLink = () => {
    router.push('/register');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1208" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrapper}>
            <Text style={styles.welcomeTitle}>Welcome to the DINE</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue to your dining experience.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter 10-digit mobile number"
                placeholderTextColor="#8b8da0"
                keyboardType="phone-pad"
                maxLength={10}
                style={styles.input}
              />
            </View>

            {otpSent && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>OTP</Text>
                <TextInput
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor="#8b8da0"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={styles.input}
                />
              </View>
            )}

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={otpSent ? handleVerifyOtp : handleSendOtp}
            >
              <Text style={styles.primaryButtonText}>{otpSent ? 'Verify OTP' : 'Send OTP'}</Text>
            </TouchableOpacity>

            <Text style={styles.noteText}>
              {otpSent ? 'For testing, use 565656.' : 'Enter your mobile number to receive an OTP.'}
            </Text>

            <View style={styles.registerLinkContainer}>
              <Text style={styles.registerLinkText}>Don&apos;t have an account? </Text>
              <TouchableOpacity onPress={handleRegisterLink}>
                <Text style={styles.registerLink}>Register here</Text>
              </TouchableOpacity>
            </View>
          </View>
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
    backgroundColor: '#0A1208',
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 520,
  },
  welcomeTitle: {
    color: '#F0F7EE',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    color: '#A0B89A',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
    maxWidth: 420,
    textAlign: 'center',
  },
  inputGroup: {
    width: '100%',
    marginBottom: 18,
  },
  label: {
    color: '#7CB342',
    fontSize: 12,
    letterSpacing: 1.2,
    marginBottom: 8,
    fontWeight: '700',
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(124,179,66,0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.20)',
    paddingVertical: 16,
    paddingHorizontal: 18,
    color: '#F0F7EE',
    fontSize: 16,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#2D5A27',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  noteText: {
    color: '#A0B89A',
    textAlign: 'center',
    marginTop: 18,
    fontSize: 12,
  },
  registerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerLinkText: {
    color: '#A0B89A',
    fontSize: 14,
  },
  registerLink: {
    color: '#7CB342',
    fontSize: 14,
    fontWeight: '700',
  },
});
