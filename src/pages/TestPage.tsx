import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { ModelTestSection } from '../components/test/ModelTestSection';
import { WrittenPracticeSection } from '../components/test/WrittenPracticeSection';
import { VivaSection } from '../components/test/VivaSection';
import { Tabs } from '../components/ui/Tabs';

type TestTab = 'model' | 'written' | 'viva';

export function TestPage() {
  const { lang } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('tab');
  const activeTab: TestTab =
    raw === 'written' || raw === 'viva' ? raw : 'model';

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">
          {lang === 'bn' ? 'পরীক্ষা, লিখিত ও ভাইভা কেন্দ্র' : 'Model Tests, Written & Viva'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {lang === 'bn'
            ? 'সময়বদ্ধ মডেল টেস্ট, নেগেটিভ মার্কিং বিশ্লেষণ, লিখিত রুব্রিক ও ভাইভা চেকলিস্ট।'
            : 'Timed model tests, negative marking analytics, written rubric, and viva prep.'}
        </p>
      </div>

      <Tabs
        ariaLabel={lang === 'bn' ? 'পরীক্ষার ধাপ' : 'Test sections'}
        value={activeTab}
        onChange={(next) => setSearchParams({ tab: next }, { replace: true })}
        items={[
          { id: 'model', label: lang === 'bn' ? 'মডেল টেস্ট' : 'Model Tests' },
          { id: 'written', label: lang === 'bn' ? 'লিখিত অনুশীলন' : 'Written' },
          { id: 'viva', label: lang === 'bn' ? 'ভাইভা' : 'Viva' },
        ]}
      />

      {activeTab === 'model' ? <ModelTestSection /> : null}
      {activeTab === 'written' ? <WrittenPracticeSection /> : null}
      {activeTab === 'viva' ? <VivaSection /> : null}
    </div>
  );
}
