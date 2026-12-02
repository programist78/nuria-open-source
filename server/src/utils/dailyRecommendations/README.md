# Daily Recommendations Algorithm

Науково обґрунтований алгоритм для розрахунку денних рекомендацій по калоріях та макронутрієнтах.

## Швидкий старт

```typescript
import { getAppropriateDailyRecommendations } from './getAppropriateDailyRecommendations';
import { Gender, Goal, HowManyWorkouts, SpecificDiet } from '../../generated/graphql';

const recommendations = getAppropriateDailyRecommendations({
    gender: Gender.Female,
    heightInCm: 165,
    weightInKg: 75,
    bornDate: new Date('1993-01-01'),
    howManyWorkouts: HowManyWorkouts.ThreeFive,
    goal: Goal.LoseWeight,
    goalWeightInKg: 65,
    speedPerWeek: 0.6,
    specificDiet: SpecificDiet.Mediterranean,
});

console.log(recommendations);
// {
//   calories: 1618.9,
//   protein: 150,
//   carbs: 182.1,
//   fats: 32.3,
//   healthScore: 95
// }
```

## Параметри

### Gender (Стать)
- `MALE` - Чоловіча
- `FEMALE` - Жіноча
- `OTHER` - Інше

### HowManyWorkouts (Кількість тренувань на тиждень)
- `ZERO_TWO` - 0-2 тренування (коефіцієнт 1.375)
- `THREE_FIVE` - 3-5 тренувань (коефіцієнт 1.55)
- `SIX_PLUS` - 6+ тренувань (коефіцієнт 1.725)

### Goal (Ціль)
- `LOSE_WEIGHT` - Схуднення
- `GAIN_WEIGHT` - Набір ваги
- `MAINTAIN_WEIGHT` - Підтримка ваги

### SpecificDiet (Тип дієти)
- `CLASSIC` - Збалансована (30% білок, 30% жири, 40% вуглеводи)
- `KETO` - Кетогенна (25% білок, 70% жири, 5% вуглеводи)
- `LOW_CARB` - Низько-вуглеводна (30% білок, 40% жири, 30% вуглеводи)
- `MEDITERRANEAN` - Середземноморська (20% білок, 35% жири, 45% вуглеводи)
- `VEGETARIAN` - Вегетаріанська (25% білок, 25% жири, 50% вуглеводи)
- `VEGAN` - Веганська (25% білок, 25% жири, 50% вуглеводи)
- `PESCETARIAN` - Пескетаріанська (25% білок, 25% жири, 50% вуглеводи)

## Результат

```typescript
{
    calories: number;      // Денна норма калорій
    protein: number;       // Білок у грамах
    carbs: number;         // Вуглеводи у грамах
    fats: number;          // Жири у грамах
    healthScore: number;   // Оцінка здоров'я плану (0-100)
}
```

## Health Score (Оцінка здоров'я)

- **90-100**: Відмінний, безпечний і стійкий план ✅
- **75-89**: Хороший план 👍
- **60-74**: Прийнятний, але можна покращити ⚠️
- **<60**: Не рекомендується, скоригуйте параметри ❌

### Фактори, що впливають на Health Score:

1. **Розумність дефіциту/профіциту калорій** (макс -30 балів)
2. **Швидкість зміни ваги** (макс -25 балів)
   - Оптимально для схуднення: 0.5-0.8 кг/тиждень
   - Оптимально для набору: 0.25-0.5 кг/тиждень
3. **Реалістичність цілі** (макс -15 балів)
4. **Сталість дієти** (макс +10 балів)
5. **Безпека калорій** (макс -40 балів)

## Приклади

### Схуднення для жінки

```typescript
const result = getAppropriateDailyRecommendations({
    gender: Gender.Female,
    heightInCm: 165,
    weightInKg: 75,
    bornDate: new Date('1993-01-01'),
    howManyWorkouts: HowManyWorkouts.ThreeFive,
    goal: Goal.LoseWeight,
    goalWeightInKg: 65,
    speedPerWeek: 0.6,
    specificDiet: SpecificDiet.Mediterranean,
});
// Calories: 1618.9 kcal
// Health Score: 95/100 ✅
```

### Набір м'язової маси для чоловіка

```typescript
const result = getAppropriateDailyRecommendations({
    gender: Gender.Male,
    heightInCm: 180,
    weightInKg: 70,
    bornDate: new Date('1998-01-01'),
    howManyWorkouts: HowManyWorkouts.SixPlus,
    goal: Goal.GainWeight,
    goalWeightInKg: 80,
    speedPerWeek: 0.4,
    specificDiet: SpecificDiet.Classic,
});
// Calories: 3381.1 kcal
// Protein: 253.6 g (високий для м'язів)
// Health Score: 100/100 ✅
```

### Кето-дієта

```typescript
const result = getAppropriateDailyRecommendations({
    gender: Gender.Male,
    heightInCm: 180,
    weightInKg: 90,
    bornDate: new Date('1988-01-01'),
    howManyWorkouts: HowManyWorkouts.ThreeFive,
    goal: Goal.LoseWeight,
    goalWeightInKg: 80,
    speedPerWeek: 0.7,
    specificDiet: SpecificDiet.Keto,
});
// Calories: 2105.3 kcal
// Carbs: 26.3 g (дуже низько для кетозу)
// Fats: 142.2 g (високо для кето)
// Health Score: 88/100 ✅
```

## Наукові основи

Алгоритм базується на:

1. **Формула Mifflin-St Jeor** - найточніша формула для BMR
   - Чоловіки: BMR = 10W + 6.25H - 5A + 5
   - Жінки: BMR = 10W + 6.25H - 5A - 161

2. **Коефіцієнти активності TDEE**
   - Базується на NHLBI Obesity Guidelines

3. **Розрахунок калорій**
   - 1 кг жиру ≈ 7700 ккал
   - Мінімальні безпечні норми: 1200 ккал (жінки), 1500 ккал (чоловіки)

4. **Макронутрієнти**
   - Білок: 1.6-2.0 г/кг залежно від цілі
   - Розподіл залежно від типу дієти

## Обмеження безпеки

- ✅ Мінімум 1000-1500 ккал/день
- ✅ Максимальний дефіцит: 1000 ккал/день
- ✅ Максимальний профіцит: 500 ккал/день
- ✅ Адаптація мінімуму під вагу користувача

## Документація

Докладна документація: [/docs/DAILY_RECOMMENDATIONS_ALGORITHM.md](../../../docs/DAILY_RECOMMENDATIONS_ALGORITHM.md)

## Джерела

- [Healthline - BMR](https://www.healthline.com/health/what-is-basal-metabolic-rate)
- [Harvard Health - Calorie Counting](https://www.health.harvard.edu/staying-healthy/calorie-counting-made-easy)
- [PubMed - ISSN Position Stand](https://pubmed.ncbi.nlm.nih.gov/28630601/)
- [NHLBI Obesity Guidelines](https://www.nhlbi.nih.gov/files/docs/guidelines/ob_gdlns.pdf)

---

**Версія:** 1.0.0  
**Дата:** 1 листопада 2025

