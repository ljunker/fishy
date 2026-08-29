import rawFish from './fish.json';
import rawDetails from './fish-details.json';
import rawImages from './images.json';
import rawQuestions from './questions.json';
import rawSources from './sources.json';
import {validateData} from './schema';

export function loadFishinatorData() {
  return validateData({
    fish: rawFish,
    questions: rawQuestions,
    sources: rawSources,
    details: rawDetails,
    images: rawImages,
  });
}
