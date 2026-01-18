import React, { useState, useEffect, useRef } from 'react';

interface Message {
    role: 'user' | 'model';
    text: string;
    imageUrl?: string; // Thêm trường này để hiển thị ảnh AI vẽ
}

const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [hasApiKey, setHasApiKey] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Lấy API Key từ Vite
    const API_KEY = import.meta.env.VITE_API_KEY;

    useEffect(() => {
        if (!API_KEY) {
            setHasApiKey(false);
            setMessages([
                { role: 'model', text: 'Chào bạn! Hệ thống chưa có API Key. Vui lòng thêm VITE_API_KEY để tôi có thể vẽ gốm giúp bạn.' }
            ]);
        } else {
            setMessages([
                { role: 'model', text: 'Chào bạn! Tôi là Sứ giả Gốm Mỹ Thiện. Bạn muốn tôi phác họa mẫu gốm nào? Hãy mô tả hình dáng hoặc màu men nhé!' }
            ]);
        }
    }, [API_KEY]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isLoading || !hasApiKey) return;

        const userPrompt = userInput;
        setMessages(prev => [...prev, { role: 'user', text: userPrompt }]);
        setUserInput('');
        setIsLoading(true);

        try {
            // Gọi trực tiếp API Hugging Face để vẽ ảnh
            const response = await fetch(
                "https://api-inference.huggingface.co/models/runwayml/stable-diffusion-v1-5",
                {
                    headers: { 
                        Authorization: `Bearer ${API_KEY}`,
                        "Content-Type": "application/json"
                    },
                    method: "POST",
                    body: JSON.stringify({ 
                        inputs: `Traditional My Thien pottery, Quang Ngai Vietnam, handcrafted, ${userPrompt}, high quality, studio lighting` 
                    }),
                }
            );

            if (!response.ok) throw new Error('API Error');

            const blob = await response.blob();
            const imgUrl = URL.createObjectURL(blob);

            setMessages(prev => [...prev, { 
                role: 'model', 
                text: `Đây là mẫu gốm phác họa cho: "${userPrompt}"`,
                imageUrl: imgUrl 
            }]);

        } catch (error) {
            console.error('Chatbot error:', error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                text: 'Xin lỗi, lò nung AI đang bận. Bạn hãy thử lại sau vài giây nhé!'
}]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Khung Chat */}
            <div className={`fixed bottom-24 right-4 sm:right-8 w-[calc(100%-2rem)] sm:w-[400px] h-[70vh] max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col transition-all duration-300 z-50 ${isOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'}`}>
                {/* Header */}
                <div className="flex justify-between items-center p-5 bg-[#A0522D] text-white rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#DEB887] rounded-full flex items-center justify-center text-xl">🏺</div>
                        <div>
                            <h3 className="font-bold">Sứ giả Mỹ Thiện</h3>
                            <p className="text-xs opacity-80">AI Phác họa gốm</p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
                        ✕
                    </button>
                </div>

                {/* Nội dung tin nhắn */}
                <div className="flex-1 p-5 space-y-4 overflow-y-auto bg-gray-50">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-[#A0522D] text-white' : 'bg-white text-gray-800 border border-gray-100'}`}>
                                <p className="text-sm">{msg.text}</p>
                                {msg.imageUrl && (
                                    <img 
                                        src={msg.imageUrl} 
                                        alt="AI Pottery" 
                                        className="mt-3 rounded-lg w-full h-auto shadow-md"
                                        onLoad={() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })}
                                    />
                                )}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="text-xs text-gray-400 italic">Đang phác họa gốm...</div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Form nhập liệu */}
                <form onSubmit={handleSendMessage} className="p-4 bg-white border-t flex gap-2 rounded-b-2xl">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Mô tả mẫu gốm bạn muốn..."
className="flex-1 px-4 py-2 border border-gray-200 rounded-full outline-none focus:ring-2 focus:ring-[#A0522D]"
                        disabled={!hasApiKey || isLoading}
                    />
                    <button 
                        type="submit" 
                        disabled={!hasApiKey || isLoading}
                        className="bg-[#A0522D] text-white p-2 rounded-full hover:scale-105 transition-transform"
                    >
                        ➤
                    </button>
                </form>
            </div>

            {/* Nút tròn mở chat */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-[#A0522D] text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-200 z-50"
            >
                <span className="text-2xl">🏺</span>
            </button>
        </>
    );
};

export default Chatbot;