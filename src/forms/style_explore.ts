// Estilos para o formulário de exploração
import { StyleSheet } from 'react-native';

export const COLORS = {
  brandBg: '#ffc401ff',
  inputBg: '#ffffffff',
  inputBorder: '#000000ff',
  pickerBorder: '#000000ff',
  link: '#0c0c0cff',
  textOnBrand: '#111111',
  danger: 'tomato',
};

export const styles = StyleSheet.create({
  // Parallax / Scroll
  root: {
  flex: 1,
  backgroundColor: COLORS.brandBg,
},
rootContent: {
  flexGrow: 1,
  backgroundColor: COLORS.brandBg,
},
// deixe o Scroll “transparente” para herdar o amarelo do root
scroll: {
  flex: 1,
  backgroundColor: COLORS.brandBg,
},
// idem aqui; controle só o espaçamento interno
scrollContent: {
  flexGrow: 1,
  paddingHorizontal: 1,   // ajuste se quiser mais/menos
  paddingBottom: 24,
  backgroundColor: 'COLORS.brandBg',
},


  // Header image
  headerImage: { width: '100%', height: 250, alignSelf: 'center' },

  // Título / formulário
  titleContainer: { flexDirection: 'row', gap: 8, marginBottom: 8, backgroundColor: 'transparent' },
  formGap: { gap: 14 },

  // Field
  fieldContainer: { gap: 6, backgroundColor: 'transparent' },
  fieldLabel: { fontWeight: '600' },
  fieldError: { color: COLORS.danger },

  // Inputs
  input: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.inputBg,
  },
  inputDisabled: { opacity: 0.7 },
  inputMultiline: { minHeight: 90, textAlignVertical: 'top' },

  // Picker
  pickerWrap: {
    borderWidth: 1,
    borderColor: COLORS.pickerBorder,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white',
  },

  // Date row
  dateRow: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.inputBg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkBtn: { color: COLORS.link, fontWeight: '700' },

  // Foto
  photoBlock: { gap: 8 },
  photoBtn: {
    backgroundColor: COLORS.inputBorder,
    color: '#ffffffff',
    paddingVertical: 10,
    textAlign: 'center',
    borderRadius: 12,
    fontWeight: '700',
  },
  photoPreview: { width: '100%', height: 180, borderRadius: 12 },

  // Submit
  submitWrap: { backgroundColor: COLORS.inputBorder, borderRadius: 12, alignItems: 'center', paddingVertical: 14 },
  submitText: { color: 'white', fontWeight: '700', textAlign: 'center', fontSize: 16 },
  submitTextDisabled: { opacity: 0.6 },

  bottomSpacer: { height: 24 },
});
