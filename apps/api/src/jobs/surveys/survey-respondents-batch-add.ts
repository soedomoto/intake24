import type { Job } from 'bullmq';
import type { IoC } from '@intake24/api/ioc';
import type { CustomField, GetJobParams } from '@intake24/common/types';
import StreamLockJob from '../stream-lock-job';

type CSVRow = GetJobParams<'SurveyRespondentsBatchAdd'>['data'][number];

export default class SurveyRespondentsBatchAdd extends StreamLockJob<'SurveyRespondentsBatchAdd'> {
  readonly name = 'SurveyRespondentsBatchAdd';

  private readonly adminSurveyService;
  private content: CSVRow[] = [];

  constructor({ logger, adminSurveyService }: Pick<IoC, 'logger' | 'adminSurveyService'>) {
    super({ logger });
    this.adminSurveyService = adminSurveyService;
  }

  /**
  /**
   * Run the task
   *
   * @param {Job} job
   * @returns {Promise<void>}
   * @memberof SurveyRespondentsBatchAdd
   */
  public async run(job: Job): Promise<void> {
    this.init(job);
    this.logger.debug('Job started.');

    this.content = this.params.data;
    await this.importChunk();

    this.logger.debug('Job finished.');
  }

  /**
   * Chunk importer
   *
   * @private
   * @returns {Promise<void>}
   * @memberof SurveyRespondentsBatchAdd
   */
  private async importChunk(): Promise<void> {
    if (!this.content.length)
      return;

    this.lock();

    const records = this.content.map((item) => {
      const { username, password, name, email, phone, ...rest } = item;

      const customFields = Object.keys(rest).reduce<CustomField[]>((acc, key) => {
        const value = (rest as Record<string, string | undefined>)[key];
        if (value)
          acc.push({ name: key, value });

        return acc;
      }, []);

      return {
        username,
        password,
        name,
        email,
        phone,
        customFields,
      };
    });

    await this.adminSurveyService.createRespondents(this.params.surveyId, records);

    await this.incrementProgress(this.content.length);

    this.content = [];
    this.unlock();
  }
}
