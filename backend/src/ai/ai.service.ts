import { BadGatewayException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { parseAiPriority, SuggestedPriority } from './ai.utils';
import { SuggestPriorityDto } from './dto/suggest-priority.dto';

@Injectable()
export class AiService {
  constructor(private readonly configService: ConfigService) {}

  async suggestPriority(dto: SuggestPriorityDto): Promise<SuggestedPriority> {
    const apiKey = this.configService.get<string>('AI_API_KEY');
    const apiUrl =
      this.configService.get<string>('AI_API_URL') ||
      'https://api.groq.com/openai/v1/chat/completions';
    const model =
      this.configService.get<string>('AI_MODEL') || 'openai/gpt-oss-20b';

    if (!apiKey || apiKey === 'isi_dengan_key_anda') {
      throw new InternalServerErrorException('AI_API_KEY belum dikonfigurasi');
    }

    const userPrompt = [
      `Judul task: ${dto.title}`,
      dto.description ? `Deskripsi: ${dto.description}` : 'Deskripsi: -',
      'Tentukan priority ("low", "medium", atau "high") dan reason singkat dalam bahasa Indonesia.',
    ].join('\n');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Kamu adalah asisten penentu prioritas task. Balas hanya dalam format JSON dengan field "priority" (low|medium|high) dan "reason" (maksimal 200 karakter).',
          },
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new BadGatewayException(`Layanan AI mengembalikan status ${response.status}`);
    }

    const data = await response.json();
    try {
      return parseAiPriority(data);
    } catch (error) {
      throw new BadGatewayException((error as Error).message);
    }
  }
}
