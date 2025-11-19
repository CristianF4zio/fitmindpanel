import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  timestamp: string;
  isUser: boolean;
}

export interface Chat {
  id: string;
  userName: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  messages?: ChatMessage[];
}

@Component({
  selector: 'app-chats',
  templateUrl: './chats.html',
  styleUrls: ['./chats.scss'],
  standalone: false
})
export class Chats implements OnInit {
  chats: Chat[] = [
    { 
      id: '1', 
      userName: 'Juan Pérez', 
      lastMessage: 'Hola, tengo una pregunta...', 
      timestamp: 'Hace 5 min', 
      unread: 2,
      messages: [
        { id: '1', sender: 'Juan Pérez', message: 'Hola, tengo una pregunta sobre mi rutina', timestamp: '10:30', isUser: false },
        { id: '2', sender: 'Staff', message: 'Hola Juan, con gusto te ayudo. ¿Cuál es tu pregunta?', timestamp: '10:31', isUser: true },
        { id: '3', sender: 'Juan Pérez', message: '¿Puedo hacer ejercicios de pecho dos días seguidos?', timestamp: '10:35', isUser: false }
      ]
    },
    { 
      id: '2', 
      userName: 'María García', 
      lastMessage: 'Gracias por la ayuda', 
      timestamp: 'Hace 1 hora', 
      unread: 0,
      messages: [
        { id: '1', sender: 'María García', message: '¿Qué ejercicios recomiendas para principiantes?', timestamp: '09:00', isUser: false },
        { id: '2', sender: 'Staff', message: 'Te recomiendo empezar con ejercicios básicos como sentadillas, flexiones y planchas', timestamp: '09:05', isUser: true },
        { id: '3', sender: 'María García', message: 'Perfecto, gracias por la ayuda', timestamp: '09:10', isUser: false }
      ]
    },
    { 
      id: '3', 
      userName: 'Carlos López', 
      lastMessage: 'Perfecto, entendido', 
      timestamp: 'Hace 2 horas', 
      unread: 1,
      messages: [
        { id: '1', sender: 'Carlos López', message: 'Necesito ayuda con mi plan de nutrición', timestamp: '08:00', isUser: false },
        { id: '2', sender: 'Staff', message: 'Claro, puedo ayudarte. ¿Qué tipo de plan buscas?', timestamp: '08:05', isUser: true },
        { id: '3', sender: 'Carlos López', message: 'Algo para ganar masa muscular', timestamp: '08:15', isUser: false },
        { id: '4', sender: 'Staff', message: 'Perfecto, te enviaré un plan personalizado', timestamp: '08:20', isUser: true },
        { id: '5', sender: 'Carlos López', message: 'Perfecto, entendido', timestamp: '08:25', isUser: false }
      ]
    },
    { 
      id: '4', 
      userName: 'Ana Martín', 
      lastMessage: '¿Puedes ayudarme con esto?', 
      timestamp: 'Hace 3 horas', 
      unread: 3,
      messages: [
        { id: '1', sender: 'Ana Martín', message: '¿Puedes ayudarme con esto?', timestamp: '07:00', isUser: false }
      ]
    },
    { 
      id: '5', 
      userName: 'Roberto Sánchez', 
      lastMessage: 'Excelente, muchas gracias', 
      timestamp: 'Hace 1 día', 
      unread: 0,
      messages: [
        { id: '1', sender: 'Roberto Sánchez', message: '¿Cómo puedo mejorar mi resistencia?', timestamp: 'Ayer', isUser: false },
        { id: '2', sender: 'Staff', message: 'Te recomiendo entrenamiento cardiovascular regular', timestamp: 'Ayer', isUser: true },
        { id: '3', sender: 'Roberto Sánchez', message: 'Excelente, muchas gracias', timestamp: 'Ayer', isUser: false }
      ]
    }
  ];

  currentChat: Chat | null = null;
  viewMode: 'list' | 'chat' = 'list';
  chatId: string | null = null;
  newMessage = '';

  tableColumns: TableColumn[] = [
    { key: 'userName', label: 'Usuario', sortable: true },
    { key: 'lastMessage', label: 'Último Mensaje', sortable: true },
    { key: 'timestamp', label: 'Fecha', sortable: true },
    { key: 'unreadDisplay', label: 'No Leídos', sortable: true, align: 'center' }
  ];

  tableActions: TableAction[] = [
    { icon: 'eye', label: 'Ver Chat', handler: (row) => this.viewChat(row.id), class: 'primary' },
    { icon: 'trash', label: 'Eliminar', handler: (row) => this.deleteChat(row.id), class: 'red' }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.chatId = params['id'];
        this.currentChat = this.chats.find(c => c.id === this.chatId) || null;
        if (this.currentChat) {
          this.viewMode = 'chat';
          this.currentChat.unread = 0;
        } else {
          this.viewMode = 'list';
          this.router.navigate(['/chats']);
        }
      } else {
        this.viewMode = 'list';
        this.currentChat = null;
      }
    });
  }

  formatData(): any[] {
    return this.chats.map(chat => ({
      ...chat,
      unreadDisplay: chat.unread > 0 ? chat.unread.toString() : '-'
    }));
  }

  viewChat(id: string): void {
    this.router.navigate(['/chats', id]);
  }

  backToList(): void {
    this.router.navigate(['/chats']);
  }

  sendMessage(): void {
    if (this.newMessage.trim() && this.currentChat) {
      const message: ChatMessage = {
        id: (this.currentChat.messages!.length + 1).toString(),
        sender: 'Staff',
        message: this.newMessage,
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        isUser: true
      };
      this.currentChat.messages!.push(message);
      this.currentChat.lastMessage = this.newMessage;
      this.currentChat.timestamp = 'Ahora';
      this.newMessage = '';
    }
  }

  deleteChat(id: string): void {
    const chat = this.chats.find(c => c.id === id);
    this.modalService.showConfirm(
      'Eliminar Chat',
      `¿Estás seguro de eliminar el chat con "${chat?.userName}"?`,
      () => {
        const index = this.chats.findIndex(c => c.id === id);
        if (index > -1) {
          this.chats.splice(index, 1);
          this.modalService.showSuccess('Chat Eliminado', 'El chat ha sido eliminado correctamente.');
          if (this.currentChat?.id === id) {
            this.backToList();
          }
        }
      }
    );
  }
}