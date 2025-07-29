import { S3Client, GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import {simpleParser} from 'mailparser';

const s3 = new S3Client();


async function listObjects(bucket: string) {
    const command = new ListObjectsV2Command({ Bucket: bucket });
    const response = await s3.send(command);
    return response.Contents || [];
}
async function main() {
    const objects = await listObjects('eladheller-com-emails');
    for (const object of objects) {
        const command = new GetObjectCommand({ Bucket: 'eladheller-com-emails', Key: object.Key });
        const response = await s3.send(command);
        const data = await response.Body?.transformToString();
        if (!data) {
            throw new Error('No data' + ' ' + object.Key);
        }
        const mailData = await simpleParser(data);
        console.log(mailData.from?.value.map((v) => v.address).join(', '));
    }
}

main().catch(console.error);