import { Stack } from 'expo-router'
import { FormPreviewScreen } from '../screens/FormPreviewScreen/FormPreviewScreen'
import { useI18n } from '../i18n/useI18n'

// The development preview of a form (unit 7.2). It is opened from the development card on the Data tab. The title of the header is the text of the dictionary.
export default function FormPreviewRoute() {
  const { messages } = useI18n()
  return (
    <>
      <Stack.Screen options={{ title: messages.form.previewTitle }} />
      <FormPreviewScreen />
    </>
  )
}
