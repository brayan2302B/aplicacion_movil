import React, {useCallback, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {AvatarView} from '../components/AvatarView';
import {useCameraModule} from '../../native/useCameraModule';
import {useTaskStore} from '../../store/taskStore';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

export function TaskDetailScreen({route}: Props): React.JSX.Element {
  const {task} = route.params;
  const {toggleTask, setAttachment} = useTaskStore();
  const {capturePhoto} = useCameraModule();
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>(
    task.attachmentUri,
  );
  const [completed, setCompleted] = useState(task.completed);

  const handleToggle = useCallback(
    (value: boolean) => {
      setCompleted(value);
      toggleTask(task.id, value);
    },
    [task.id, toggleTask],
  );

  const handleAttachPhoto = useCallback(async () => {
    try {
      const result = await capturePhoto();
      if (result) {
        await setAttachment(task.id, result.uri);
        setAttachmentUri(result.uri);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Error de cámara';
      if (msg === 'PERMISSION_DENIED') {
        Alert.alert(
          'Permiso de Cámara',
          'El acceso a la cámara fue denegado. Habilítalo en Configuración.',
        );
      } else {
        Alert.alert('Error', msg);
      }
    }
  }, [capturePhoto, task.id, setAttachment]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <AvatarView name={task.title} style={styles.avatar} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{task.title}</Text>
          <Text style={styles.subtitle}>Usuario #{task.userId}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Estado</Text>
          <View style={styles.statusRow}>
            <Text style={[styles.statusText, completed ? styles.done : styles.pending]}>
              {completed ? '✓ Terminada' : '● Pendiente'}
            </Text>
            <Switch
              value={completed}
              onValueChange={handleToggle}
              trackColor={{false: '#444', true: '#e9456040'}}
              thumbColor={completed ? '#e94560' : '#888'}
            />
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>ID de Tarea</Text>
          <Text style={styles.value}>#{task.id}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Foto Adjunta</Text>

      {attachmentUri ? (
        <View style={styles.photoContainer}>
          <Image
            source={{uri: `file://${attachmentUri}`}}
            style={styles.photo}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.replaceBtn}
            onPress={handleAttachPhoto}>
            <Text style={styles.replaceBtnText}>Reemplazar Foto</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.attachBtn} onPress={handleAttachPhoto}>
          <Text style={styles.attachBtnIcon}>📷</Text>
          <Text style={styles.attachBtnText}>Adjuntar Foto</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0f0f1e'},
  content: {padding: 16, gap: 16},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 16,
  },
  avatar: {width: 60, height: 60},
  headerText: {flex: 1},
  title: {color: '#fff', fontSize: 16, fontWeight: 'bold', lineHeight: 22},
  subtitle: {color: '#888', fontSize: 12, marginTop: 4},
  card: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 16,
  },
  row: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8},
  statusRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  label: {color: '#aaa', fontSize: 14},
  value: {color: '#fff', fontSize: 14},
  statusText: {fontSize: 13, fontWeight: '600'},
  done: {color: '#2ecc71'},
  pending: {color: '#e67e22'},
  divider: {height: 1, backgroundColor: '#ffffff10'},
  sectionTitle: {color: '#aaa', fontSize: 13, fontWeight: '600', marginTop: 4},
  photoContainer: {gap: 10},
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: '#16213e',
  },
  replaceBtn: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e94560',
  },
  replaceBtnText: {color: '#e94560', fontWeight: 'bold'},
  attachBtn: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#ffffff20',
    borderStyle: 'dashed',
  },
  attachBtnIcon: {fontSize: 32},
  attachBtnText: {color: '#aaa', fontSize: 15},
});
