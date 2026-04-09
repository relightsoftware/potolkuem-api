import * as React from 'react';
import {
  Body,
  Container,
  Font,
  Head,
  Heading,
  Html,
  Preview,
  Tailwind,
  Text,
} from '@react-email/components';
import { format } from 'date-fns';

interface TicketTemplateProps {
  ticket: any;
}

export default function TicketTemplate({ ticket }: TicketTemplateProps) {
  return (
    <Html>
      <Head>
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Arial"
          webFont={{
            url: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
            format: 'woff2',
          }}
        />
      </Head>
      <Tailwind
        config={{}}
        children={
          <>
            <Preview>{ticket.event.game.product.name}</Preview>
            <Body className="bg-gray-50 font-sans text-gay-700">
              <Container className="max-w-2xl mx-auto bg-white rounded-md shadow-md">
                <div className="relative px-8 py-16 overflow-hidden">
                  <div className="relative text-center">
                    <Heading className="text-2xl font-bold text-slate-900">
                      {ticket.event.game.product.name}
                    </Heading>
                    <Text className="text-base text-slate-500 mt-2">
                      Предъявите код для прохода на игру
                    </Text>
                  </div>
                  <div className="p-8 mt-8 bg-gray-100 rounded-xl">
                    <Heading className="text-3xl font-semibold text-slate-900 text-center">
                      {ticket.code}
                    </Heading>
                    <Text className="mt-3 flex justify-between text-sm text-slate-500 text-center">
                      {format(ticket.event.startDate, 'dd.MM.yyyy, HH:mm')}
                    </Text>
                    <Text className="mt-3 flex justify-between text-sm text-slate-500 text-center">
                      {ticket.event.location.address}
                    </Text>
                  </div>
                </div>
              </Container>
            </Body>
          </>
        }
      />
    </Html>
  );
}
