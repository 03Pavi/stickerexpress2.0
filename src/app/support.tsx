import { ScrollView, StyleSheet, Text } from 'react-native';

import { BodyText, DieCard, Headline, sharedStyles } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';

// Questions as listed on the public FAQ. Answers are not in the app yet.
const QUESTIONS = [
  'How long does it take from order to delivery?',
  'Can I get my order faster?',
  'Which payment methods do you accept?',
  'Can I track my order?',
  'What is your most popular sticker material?',
  'Can I order custom stickers, labels and decals in small quantities?',
];

export default function SupportScreen() {
  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <Headline>SUPPORT</Headline>
      <BodyText muted>Common questions. Live chat and answers inside the app are coming soon.</BodyText>
      {QUESTIONS.map((q) => (
        <DieCard key={q} style={styles.card}>
          <Text style={styles.q}>{q}</Text>
        </DieCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: StickerColors.white, padding: StickerSpace.md },
  q: { fontFamily: StickerFonts.bodyBold, fontSize: 16, color: StickerColors.ink },
});
